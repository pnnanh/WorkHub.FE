/**
 * Authentication Service
 * Handles JWT token management and authentication operations
 */

import { APP_CONFIG } from '../../config/app.config';
import { API_ENDPOINTS } from '../../config/api.config';
import { storage } from '../utils/storage.utils';
import { request } from '../api/axios.config';
import { tokenStore } from './token.store';
import type {
  User,
  UserRole,
  AuthTokens,
  RefreshTokenResponse,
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
      // Save tokens
      this.saveTokens({
        accessToken: response.value.accessToken,
        refreshToken: response.value.refreshToken,
        expiresIn: this.calculateExpiresIn(response.value.expiresAt),
      });
      // Save user info derived from the login response
      this.saveUser({
        id: response.value.userId,
        email: response.value.email,
        firstName: response.value.firstName,
        lastName: response.value.lastName,
        fullName: `${response.value.firstName} ${response.value.lastName}`,
        roles: [] as UserRole[],
        isActive: true,
        isEmailVerified: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    return response;
  }

  /**
   * Calculate expiresIn (seconds) from expiresAt (ISO date)
   */
  private static calculateExpiresIn(expiresAt: string): number {
    const expiryDate = new Date(expiresAt);
    const now = new Date();
    return Math.floor((expiryDate.getTime() - now.getTime()) / 1000);
  }

  /**
   * Register new user
   */
  static async register(data: RegisterRequest): Promise<ApiResponse<{ userId: string }>> {
    return request<{ userId: string }>({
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
      const refreshToken = this.getRefreshToken();
      const user = this.getUser();
      await request({
        url: API_ENDPOINTS.auth.logout,
        method: 'POST',
        data: {
          userId: user?.id,
          refreshToken: refreshToken ?? '',
          accessToken: tokenStore.getAccessToken(),
        },
      });
    } finally {
      this.clearTokens();
      this.clearUser();
    }
  }

  /**
   * Refresh access token.
   * The BE refresh endpoint returns expiresAt (ISO date string). This method
   * normalises it to expiresIn (seconds) before storing, matching AuthTokens.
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

    const response = await request<RefreshTokenResponse>({
      url: API_ENDPOINTS.auth.refresh,
      method: 'POST',
      data: { refreshToken } as RefreshTokenRequest,
    });

    if (response.isSuccess && response.value) {
      const tokens: AuthTokens = {
        accessToken: response.value.accessToken,
        refreshToken: response.value.refreshToken,
        expiresIn: this.calculateExpiresIn(response.value.expiresAt),
      };
      this.saveTokens(tokens);
      return { ...response, value: tokens };
    }

    return response as unknown as ApiResponse<AuthTokens>;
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
   * Save authentication tokens.
   * Access token is kept in memory only (XSS mitigation).
   * Refresh token is persisted in localStorage for session restore across reloads.
   */
  static saveTokens(tokens: AuthTokens): void {
    tokenStore.setAccessToken(tokens.accessToken);
    storage.local.set(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY, tokens.refreshToken);
  }

  /**
   * Get access token from memory.
   */
  static getAccessToken(): string | null {
    return tokenStore.getAccessToken();
  }

  /**
   * Get refresh token from localStorage.
   */
  static getRefreshToken(): string | null {
    return storage.local.get<string>(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY);
  }

  /**
   * Returns true if this device has a stored refresh token that might be
   * used to restore a session (access token may not be in memory yet).
   */
  static hasStoredSession(): boolean {
    return !!this.getRefreshToken();
  }

  /**
   * Clear tokens (memory + localStorage).
   */
  static clearTokens(): void {
    tokenStore.clear();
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
   * Check if user is actively authenticated (in-memory access token present).
   * Returns false on page reload until session is restored by AuthProvider.
   */
  static isAuthenticated(): boolean {
    return !!tokenStore.getAccessToken() && !!this.getUser();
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
