/**
 * Auth Context
 * Provides authentication state and actions across the app
 */

/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import AuthService from './auth.service';
import { graphqlClient } from '../api/graphql.config';
import { request } from '../api/axios.config';
import { API_ENDPOINTS } from '../../config/api.config';
import type { AuthContextType, AuthState, LoginRequest, RegisterRequest, User } from '../types/auth.types';
import { UserRole } from '../types/auth.types';
import { useUserStore } from '../../store/userStore';

/**
 * Initial state:
 * - isAuthenticated is always false on page load because the access token lives
 *   in memory and is gone on reload. AuthProvider mounts a restore effect.
 * - isLoading is true when a refresh token is stored so PrivateRoute shows a
 *   spinner instead of immediately redirecting to login.
 */
// A factory rather than a module-level constant so each AuthProvider instance
// evaluates current storage state at mount time, not at module-import time.
// This matters in tests (multiple mounts per file) and in React Strict Mode
// (double-invocation).
const getInitialState = (): AuthState => ({
  // User profile is never cached in localStorage (security: prevents XSS
  // credential harvest). The session-restore effect fetches a fresh profile
  // from /users/me before setting isAuthenticated = true.
  user: null,
  isAuthenticated: false,
  isLoading: AuthService.hasStoredSession(),
  error: null,
});

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, setState] = useState<AuthState>(getInitialState);
  const queryClient = useQueryClient();

  // Keep a ref to the current state so callbacks that depend on it (e.g.
  // refreshToken) don't need state in their dependency array, avoiding
  // unnecessary re-creations on every state update.
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // On mount: if a refresh token exists but the access token is not yet in
  // memory (page reload), attempt to restore the session silently.
  useEffect(() => {
    if (!AuthService.hasStoredSession()) {
      return;
    }

    const restoreSession = async () => {
      try {
        const refreshed = await AuthService.refreshToken();

        if (!refreshed.isSuccess) {
          AuthService.clearAll();
          useUserStore.getState().setActiveOrganizationId(null);
          setState({ user: null, isAuthenticated: false, isLoading: false, error: null });
          return;
        }

        // Fetch the full profile (includes roles) before marking authenticated.
        const profileRes = await request<User>({ url: API_ENDPOINTS.users.me });

        if (profileRes.isSuccess && profileRes.value) {
          setState({ user: profileRes.value, isAuthenticated: true, isLoading: false, error: null });
        } else {
          AuthService.clearAll();
          useUserStore.getState().setActiveOrganizationId(null);
          setState({ user: null, isAuthenticated: false, isLoading: false, error: null });
        }
      } catch {
        AuthService.clearAll();
        useUserStore.getState().setActiveOrganizationId(null);
        setState({ user: null, isAuthenticated: false, isLoading: false, error: null });
      }
    };

    restoreSession();
   
  }, []);

  // Listen for session-expired events dispatched by axios interceptor
  useEffect(() => {
    const handleSessionExpired = () => {
      setState({ user: null, isAuthenticated: false, isLoading: false, error: null });
      queryClient.clear();
      graphqlClient.clearStore();
    };

    window.addEventListener('auth:session-expired', handleSessionExpired);
    return () => window.removeEventListener('auth:session-expired', handleSessionExpired);
  }, [queryClient]);

  // Invalidate queries that may have been cached under the now-invalid org when
  // the axios interceptor detects an org-access-denied 403 and clears the org ID.
  useEffect(() => {
    const handleOrgAccessDenied = () => {
      queryClient.clear();
    };

    window.addEventListener('auth:org-access-denied', handleOrgAccessDenied);
    return () => window.removeEventListener('auth:org-access-denied', handleOrgAccessDenied);
  }, [queryClient]);

  const login = useCallback(async (credentials: LoginRequest) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    const response = await AuthService.login(credentials);

    if (response.isSuccess && response.value) {
      // Fetch the full user profile (with roles) BEFORE marking as authenticated
      // so role-gated routes never see an empty-roles window.
      const profileRes = await request<User>({ url: API_ENDPOINTS.users.me });

      const baseUser: User = {
        id: response.value.userId,
        email: response.value.email,
        firstName: response.value.firstName,
        lastName: response.value.lastName,
        fullName: `${response.value.firstName} ${response.value.lastName}`,
        roles: [],
        isActive: false,
        isEmailVerified: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const profile = profileRes.isSuccess && profileRes.value ? profileRes.value : null;
      const fullUser: User = profile
        ? {
            ...baseUser,
            ...profile,
            fullName: profile.fullName ?? `${profile.firstName} ${profile.lastName}`,
            roles: ((profile as unknown as { roles?: string[] }).roles ?? []) as UserRole[],
            isActive: (profile as unknown as { status?: string }).status === 'Active',
            isEmailVerified: (profile as unknown as { isEmailVerified?: boolean }).isEmailVerified ?? false,
          }
        : baseUser;

      setState({
        user: fullUser,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } else {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        isAuthenticated: false,
        error: response.error?.message || 'Login failed',
      }));
    }

    return response;
  }, []);

  const register = useCallback(async (data: RegisterRequest) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    const response = await AuthService.register(data);

    if (response.isSuccess) {
      setState((prev) => ({ ...prev, isLoading: false }));
    } else {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: response.error?.message || 'Registration failed',
      }));
    }

    return response;
  }, []);

  const logout = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true }));
    await AuthService.logout(stateRef.current.user?.id);
    queryClient.clear();
    graphqlClient.clearStore();
    useUserStore.getState().setActiveOrganizationId(null);
    setState({ user: null, isAuthenticated: false, isLoading: false, error: null });
  }, [queryClient]);

  const refreshToken = useCallback(async () => {
    const response = await AuthService.refreshToken();
    // Read current user via ref — avoids stale closure and prevents this
    // callback from being recreated on every state.user change.
    if (response.isSuccess && stateRef.current.user) {
      setState((prev) => ({ ...prev, isAuthenticated: true }));
    } else if (!response.isSuccess) {
      queryClient.clear();
      setState({ user: null, isAuthenticated: false, isLoading: false, error: null });
    }
    return response;
  }, [queryClient]);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  const value = useMemo<AuthContextType>(() => ({
    ...state,
    login,
    register,
    logout,
    refreshToken,
    updateUser: (user) => setState((prev) => ({ ...prev, user })),
    clearError,
  }), [state, login, register, logout, refreshToken, clearError]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }
  return ctx;
};

export default AuthProvider;
