import { describe, it, expect, beforeEach } from 'vitest';
import { AuthService } from '../auth.service';
import { storage } from '../../utils/storage.utils';
import { APP_CONFIG } from '../../../config/app.config';

// MSW handlers are loaded globally via setupTests.ts (includes authHandlers)

describe('AuthService', () => {
  beforeEach(() => {
    AuthService.clearAll();
  });

  describe('Token management', () => {
    it('saveTokens / getAccessToken / getRefreshToken', () => {
      AuthService.saveTokens({
        accessToken: 'at-123',
        refreshToken: 'rt-456',
        expiresIn: 900,
      });

      expect(AuthService.getAccessToken()).toBe('at-123');
      expect(AuthService.getRefreshToken()).toBe('rt-456');
    });

    it('clearTokens removes both tokens', () => {
      AuthService.saveTokens({ accessToken: 'a', refreshToken: 'r', expiresIn: 1 });
      AuthService.clearTokens();

      expect(AuthService.getAccessToken()).toBeNull();
      expect(AuthService.getRefreshToken()).toBeNull();
    });
  });

  describe('User management', () => {
    const mockUser = {
      id: 'u1',
      email: 'a@b.com',
      firstName: 'A',
      lastName: 'B',
      fullName: 'A B',
      roles: [],
      isActive: true,
      isEmailVerified: true,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01',
    };

    it('saveUser / getUser', () => {
      AuthService.saveUser(mockUser);
      expect(AuthService.getUser()).toEqual(mockUser);
    });

    it('clearUser removes user', () => {
      AuthService.saveUser(mockUser);
      AuthService.clearUser();
      expect(AuthService.getUser()).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('returns false when no token or user', () => {
      expect(AuthService.isAuthenticated()).toBe(false);
    });

    it('returns false when only token exists', () => {
      storage.local.set(APP_CONFIG.TOKEN_STORAGE_KEY, 'token');
      expect(AuthService.isAuthenticated()).toBe(false);
    });

    it('returns true when both token and user exist', () => {
      AuthService.saveTokens({ accessToken: 'tk', refreshToken: 'rt', expiresIn: 900 });
      AuthService.saveUser({
        id: 'u1', email: 'a@b.com', firstName: 'A', lastName: 'B',
        fullName: 'A B', roles: [], isActive: true, isEmailVerified: true,
        createdAt: '', updatedAt: '',
      });
      expect(AuthService.isAuthenticated()).toBe(true);
    });
  });

  describe('clearAll', () => {
    it('removes tokens and user', () => {
      AuthService.saveTokens({ accessToken: 'a', refreshToken: 'r', expiresIn: 1 });
      AuthService.saveUser({
        id: 'u1', email: 'a@b.com', firstName: 'A', lastName: 'B',
        fullName: 'A B', roles: [], isActive: true, isEmailVerified: true,
        createdAt: '', updatedAt: '',
      });
      AuthService.clearAll();
      expect(AuthService.isAuthenticated()).toBe(false);
      expect(AuthService.getAccessToken()).toBeNull();
      expect(AuthService.getUser()).toBeNull();
    });
  });

  describe('login', () => {
    it('saves tokens on successful login', async () => {
      const response = await AuthService.login({
        email: 'test@example.com',
        password: 'password',
      });

      expect(response.isSuccess).toBe(true);
      expect(response.value).toBeTruthy();
      expect(response.value?.accessToken).toBe('mock-access-token');
      expect(AuthService.getAccessToken()).toBe('mock-access-token');
      expect(AuthService.getRefreshToken()).toBe('mock-refresh-token');
      expect(AuthService.getUser()).toBeTruthy();
    });

    it('returns error on invalid credentials', async () => {
      const response = await AuthService.login({
        email: 'test@example.com',
        password: 'wrong',
      });

      expect(response.isSuccess).toBe(false);
      expect(AuthService.getAccessToken()).toBeNull();
    });
  });

  describe('register', () => {
    it('returns success on valid registration', async () => {
      const response = await AuthService.register({
        email: 'new@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!',
        firstName: 'New',
        lastName: 'User',
      });

      expect(response.isSuccess).toBe(true);
      expect(response.value?.email).toBe('new@example.com');
    });
  });

  describe('logout', () => {
    it('clears all auth data', async () => {
      // Setup auth state first
      AuthService.saveTokens({ accessToken: 'a', refreshToken: 'r', expiresIn: 900 });
      AuthService.saveUser({
        id: 'u1', email: 'a@b.com', firstName: 'A', lastName: 'B',
        fullName: 'A B', roles: [], isActive: true, isEmailVerified: true,
        createdAt: '', updatedAt: '',
      });

      await AuthService.logout();

      expect(AuthService.getAccessToken()).toBeNull();
      expect(AuthService.getRefreshToken()).toBeNull();
      expect(AuthService.getUser()).toBeNull();
    });
  });

  describe('refreshToken', () => {
    it('returns error when no refresh token available', async () => {
      const response = await AuthService.refreshToken();
      expect(response.isSuccess).toBe(false);
      expect(response.error?.message).toContain('No refresh token');
    });

    it('saves new tokens on successful refresh', async () => {
      AuthService.saveTokens({ accessToken: 'old', refreshToken: 'mock-refresh-token', expiresIn: 900 });
      AuthService.saveUser({
        id: 'u1', email: 'a@b.com', firstName: 'A', lastName: 'B',
        fullName: 'A B', roles: [], isActive: true, isEmailVerified: true,
        createdAt: '', updatedAt: '',
      });

      const response = await AuthService.refreshToken();
      expect(response.isSuccess).toBe(true);
    });
  });

  describe('changePassword', () => {
    it('returns success for correct current password', async () => {
      const response = await AuthService.changePassword({
        currentPassword: 'oldpassword',
        newPassword: 'NewPassword123!',
        confirmPassword: 'NewPassword123!',
      });
      expect(response.isSuccess).toBe(true);
    });

    it('returns error for incorrect current password', async () => {
      const response = await AuthService.changePassword({
        currentPassword: 'wrongpassword',
        newPassword: 'NewPassword123!',
        confirmPassword: 'NewPassword123!',
      });
      expect(response.isSuccess).toBe(false);
    });
  });

  describe('forgotPassword', () => {
    it('returns success', async () => {
      const response = await AuthService.forgotPassword({ email: 'test@example.com' });
      expect(response.isSuccess).toBe(true);
    });
  });

  describe('resetPassword', () => {
    it('returns success for valid token', async () => {
      const response = await AuthService.resetPassword({
        email: 'test@example.com',
        token: 'valid-reset-token',
        newPassword: 'NewPass123!',
        confirmPassword: 'NewPass123!',
      });
      expect(response.isSuccess).toBe(true);
    });

    it('returns error for invalid token', async () => {
      const response = await AuthService.resetPassword({
        email: 'test@example.com',
        token: 'expired-token',
        newPassword: 'NewPass123!',
        confirmPassword: 'NewPass123!',
      });
      expect(response.isSuccess).toBe(false);
    });
  });

  describe('verifyEmail', () => {
    it('returns success for valid token', async () => {
      const response = await AuthService.verifyEmail({ userId: '11111111-1111-1111-1111-111111111111', verificationToken: 'valid-verification-token' });
      expect(response.isSuccess).toBe(true);
    });

    it('returns error for invalid token', async () => {
      const response = await AuthService.verifyEmail({ userId: '11111111-1111-1111-1111-111111111111', verificationToken: 'bad-token' });
      expect(response.isSuccess).toBe(false);
    });
  });
});
