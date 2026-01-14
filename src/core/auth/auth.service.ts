/**
 * Authentication Service
 * Handles JWT token management and authentication operations
 */

import { APP_CONFIG } from '../../config/app.config';
import { API_ENDPOINTS } from '../../config/api.config';
import { storage } from '../utils/storage.utils';
import { request } from '../api/axios.config';
import type {
  User,
  AuthTokens,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
  VerifyEmailRequest,
  RefreshTokenRequest,
} from '../types/auth.types';
import type { ApiResponse } from '../types/api.types';

/**
 * Authentication Service Class
 */
export class AuthService {
  /**
   * Login user
   */
  static async login(credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    const response = await request<LoginResponse>({
      url: API_ENDPOINTS.auth.login,
      method: 'POST',
      data: credentials,
    });

    if (response.isSuccess && response.value) {
      this.saveTokens({
        accessToken: response.value.accessToken,
        refreshToken: response.value.refreshToken,
        expiresIn: response.value.expiresIn,
      });
      this.saveUser(response.value.user);
    }

    return response;
  }

  /**
   * Register new user
   */
  static async register(data: RegisterRequest): Promise<ApiResponse<User>> {
    return request<User>({
      url: API_ENDPOINTS.auth.register,
      method: 'POST',
      data,
    });
  }

  /**
   * Logout user
   */
  static async logout(): Promise<void> {
    try {
      await request({
        url: API_ENDPOINTS.auth.logout,
        method: 'POST',
      });
    } finally {
      this.clearTokens();
      this.clearUser();
    }
  }

  /**
   * Refresh access token
   */
  static async refreshToken(): Promise<ApiResponse<AuthTokens>> {
    const refreshToken = this.getRefreshToken();

    if (!refreshToken) {
      return {
        value: null,
        isSuccess: false,
        isFailure: true,
        error: {
          type: 'AuthError',
          message: 'No refresh token available',
          statusCode: 401,
        },
      };
    }

    const response = await request<AuthTokens>({
      url: API_ENDPOINTS.auth.refresh,
      method: 'POST',
      data: { refreshToken } as RefreshTokenRequest,
    });

    if (response.isSuccess && response.value) {
      this.saveTokens(response.value);
    }

    return response;
  }

  /**
   * Change password
   */
  static async changePassword(data: ChangePasswordRequest): Promise<ApiResponse<void>> {
    return request<void>({
      url: API_ENDPOINTS.auth.changePassword,
      method: 'PUT',
      data,
    });
  }

  /**
   * Request password reset
   */
  static async forgotPassword(data: ForgotPasswordRequest): Promise<ApiResponse<void>> {
    return request<void>({
      url: API_ENDPOINTS.auth.forgotPassword,
      method: 'POST',
      data,
    });
  }

  /**
   * Reset password with token
   */
  static async resetPassword(data: ResetPasswordRequest): Promise<ApiResponse<void>> {
    return request<void>({
      url: API_ENDPOINTS.auth.resetPassword,
      method: 'POST',
      data,
    });
  }

  /**
   * Verify email
   */
  static async verifyEmail(data: VerifyEmailRequest): Promise<ApiResponse<void>> {
    return request<void>({
      url: API_ENDPOINTS.auth.verifyEmail,
      method: 'POST',
      data,
    });
  }

  /**
   * Save authentication tokens
   */
  static saveTokens(tokens: AuthTokens): void {
    storage.local.set(APP_CONFIG.TOKEN_STORAGE_KEY, tokens.accessToken);
    storage.local.set(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY, tokens.refreshToken);
  }

  /**
   * Get access token
   */
  static getAccessToken(): string | null {
    return storage.local.get<string>(APP_CONFIG.TOKEN_STORAGE_KEY);
  }

  /**
   * Get refresh token
   */
  static getRefreshToken(): string | null {
    return storage.local.get<string>(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY);
  }

  /**
   * Clear tokens
   */
  static clearTokens(): void {
    storage.local.remove(APP_CONFIG.TOKEN_STORAGE_KEY);
    storage.local.remove(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY);
  }

  /**
   * Save user info
   */
  static saveUser(user: User): void {
    storage.local.set(APP_CONFIG.USER_STORAGE_KEY, user);
  }

  /**
   * Get user info
   */
  static getUser(): User | null {
    return storage.local.get<User>(APP_CONFIG.USER_STORAGE_KEY);
  }

  /**
   * Clear user info
   */
  static clearUser(): void {
    storage.local.remove(APP_CONFIG.USER_STORAGE_KEY);
  }

  /**
   * Check if user is authenticated
   */
  static isAuthenticated(): boolean {
    const token = this.getAccessToken();
    const user = this.getUser();
    return !!token && !!user;
  }

  /**
   * Clear all auth data
   */
  static clearAll(): void {
    this.clearTokens();
    this.clearUser();
  }
}

export default AuthService;
