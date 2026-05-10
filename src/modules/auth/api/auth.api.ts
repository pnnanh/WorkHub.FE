/**
 * Auth API wrappers
 */

import AuthService from '../../../core/auth/auth.service';
import { API_ENDPOINTS } from '../../../config/api.config';
import { request } from '../../../core/api/axios.config';
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  VerifyEmailRequest,
  ChangePasswordRequest,
  AuthTokens,
  User,
} from '../../../core/types/auth.types';
import type { ApiResponse } from '../../../core/types/api.types';

export const login = (payload: LoginRequest): Promise<ApiResponse<LoginResponse>> => AuthService.login(payload);
export const register = (payload: RegisterRequest): Promise<ApiResponse<User>> => AuthService.register(payload);
export const logout = (): Promise<void> => AuthService.logout();
export const refresh = (): Promise<ApiResponse<AuthTokens>> => AuthService.refreshToken();
export const forgotPassword = (payload: ForgotPasswordRequest): Promise<ApiResponse<void>> => AuthService.forgotPassword(payload);
export const resetPassword = (payload: ResetPasswordRequest): Promise<ApiResponse<void>> => AuthService.resetPassword(payload);
export const verifyEmail = (payload: VerifyEmailRequest): Promise<ApiResponse<void>> => AuthService.verifyEmail(payload);
export const changePassword = (payload: ChangePasswordRequest): Promise<ApiResponse<void>> => AuthService.changePassword(payload);
export const resendVerification = (payload: { email: string }): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.auth.resendVerification,
    method: 'POST',
    data: payload,
  });
export const getVerificationStatus = (): Promise<ApiResponse<{ isVerified: boolean }>> =>
  request<{ isVerified: boolean }>({
    url: API_ENDPOINTS.auth.verificationStatus,
    method: 'GET',
  });
export const getAuthPermissions = (): Promise<ApiResponse<string[]>> =>
  request<string[]>({
    url: API_ENDPOINTS.auth.permissions,
    method: 'GET',
  });

export const getStoredUser = () => AuthService.getUser();
export const isAuthenticated = () => AuthService.isAuthenticated();

export type { ApiResponse };
