/**
 * Authentication-related TypeScript types
 */

import type { BaseEntity } from './common.types';
import type { ApiResponse } from './api.types';

/**
 * User entity
 */
export interface User extends BaseEntity {
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phoneNumber?: string;
  avatar?: string;
  roles: UserRole[];
  isActive: boolean;
  isEmailVerified: boolean;
}

/**
 * User role
 */
export enum UserRole {
  Admin = 'Admin',
  User = 'User',
  Manager = 'Manager',
}

/**
 * Authentication tokens
 */
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

/**
 * Login response - matches backend flat structure
 */
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string; // ISO date string from backend
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
}

/**
 * Login request
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Register request
 */
export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
}

/**
 * Forgot password request
 */
export interface ForgotPasswordRequest {
  email: string;
}

/**
 * Reset password request
 */
export interface ResetPasswordRequest {
  email: string;
  token: string;
  newPassword: string;
  confirmPassword: string;
}

/**
 * Change password request
 */
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

/**
 * Verify email request
 */
export interface VerifyEmailRequest {
  userId: string;
  verificationToken: string;
}

/**
 * Refresh token request
 */
export interface RefreshTokenRequest {
  refreshToken: string;
}

/**
 * Auth context state
 */
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

/**
 * Auth context actions
 */
export interface AuthActions {
  login: (credentials: LoginRequest) => Promise<ApiResponse<LoginResponse>>;
  register: (data: RegisterRequest) => Promise<ApiResponse<User>>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<ApiResponse<AuthTokens>>;
  updateUser: (user: User) => void;
  clearError: () => void;
}

/**
 * Auth context type
 */
export interface AuthContextType extends AuthState, AuthActions {}
