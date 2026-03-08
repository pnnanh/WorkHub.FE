/**
 * Auth Context
 * Provides authentication state and actions across the app
 */

/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import AuthService from './auth.service';
import type { AuthContextType, AuthState, LoginRequest, RegisterRequest } from '../types/auth.types';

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

  const login = useCallback(async (credentials: LoginRequest) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    const response = await AuthService.login(credentials);

    if (response.isSuccess && response.value) {
      // Convert LoginResponse to User object
      const user = {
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
    setState({ user: null, isAuthenticated: false, isLoading: false, error: null });
  }, []);

  const refreshToken = useCallback(async () => {
    const response = await AuthService.refreshToken();
    if (response.isSuccess && state.user) {
      setState((prev) => ({ ...prev, isAuthenticated: true }));
    } else if (!response.isSuccess) {
      setState({ user: null, isAuthenticated: false, isLoading: false, error: null });
    }
    return response;
  }, [state.user]);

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
