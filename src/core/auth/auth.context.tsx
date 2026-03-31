/**
 * Auth Context
 * Provides authentication state and actions across the app
 */

/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import AuthService from './auth.service';
import { request } from '../api/axios.config';
import { API_ENDPOINTS } from '../../config/api.config';
import type { AuthContextType, AuthState, LoginRequest, RegisterRequest, User } from '../types/auth.types';

const initialState: AuthState = {
  user: AuthService.getUser(),
  isAuthenticated: AuthService.isAuthenticated(),
  isLoading: false,
  error: null,
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, setState] = useState<AuthState>(initialState);
  const queryClient = useQueryClient();

  // Listen for session-expired events dispatched by axios interceptor
  useEffect(() => {
    const handleSessionExpired = () => {
      setState({ user: null, isAuthenticated: false, isLoading: false, error: null });
      queryClient.clear();
    };

    window.addEventListener('auth:session-expired', handleSessionExpired);
    return () => window.removeEventListener('auth:session-expired', handleSessionExpired);
  }, [queryClient]);

  const login = useCallback(async (credentials: LoginRequest) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    const response = await AuthService.login(credentials);

    if (response.isSuccess && response.value) {
      // Convert LoginResponse to User object
      const user: User = {
        id: response.value.userId,
        email: response.value.email,
        firstName: response.value.firstName,
        lastName: response.value.lastName,
        fullName: `${response.value.firstName} ${response.value.lastName}`,
        roles: [],
        isActive: true,
        isEmailVerified: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setState({
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      // Hydrate full user profile (with roles) from /users/me
      request<User>({ url: API_ENDPOINTS.users.me }).then((profileRes) => {
        if (profileRes.isSuccess && profileRes.value) {
          const fullUser: User = { ...user, ...profileRes.value };
          setState((prev) => prev.isAuthenticated ? { ...prev, user: fullUser } : prev);
          AuthService.saveUser(fullUser);
        }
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
    await AuthService.logout();
    queryClient.clear();
    setState({ user: null, isAuthenticated: false, isLoading: false, error: null });
  }, [queryClient]);

  const refreshToken = useCallback(async () => {
    const response = await AuthService.refreshToken();
    if (response.isSuccess && state.user) {
      setState((prev) => ({ ...prev, isAuthenticated: true }));
    } else if (!response.isSuccess) {
      queryClient.clear();
      setState({ user: null, isAuthenticated: false, isLoading: false, error: null });
    }
    return response;
  }, [state.user, queryClient]);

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
