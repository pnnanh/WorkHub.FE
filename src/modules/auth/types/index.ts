/**
 * Auth module types
 */

import { z } from 'zod';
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
import { registerSchema, forgotPasswordSchema, resetPasswordSchema, verifyEmailSchema, changePasswordSchema } from '../validators';

export type LoginFormValues = {
  email: string;
  password: string;
  rememberMe: boolean;
};
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
export type VerifyEmailFormValues = z.infer<typeof verifyEmailSchema>;
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

export type { LoginRequest, LoginResponse, RegisterRequest, ForgotPasswordRequest, ResetPasswordRequest, VerifyEmailRequest, ChangePasswordRequest, AuthTokens, User };
export type AuthApiResponse<T> = ApiResponse<T>;
