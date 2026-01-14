/**
 * Auth API wrappers
 */

import AuthService from '../../../core/auth/auth.service';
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

export const getStoredUser = () => AuthService.getUser();
export const isAuthenticated = () => AuthService.isAuthenticated();

export type { ApiResponse };
