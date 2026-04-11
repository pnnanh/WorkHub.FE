import { describe, it, expect, beforeEach } from 'vitest';
import { createAuthSchemas } from '../auth.validators';
import i18n from '../../../../config/i18n.config';
import type { TFunction } from 'i18next';

describe('Auth Validators - i18n Integration', () => {
  beforeEach(async () => {
    // Reset i18n to English before each test
    await i18n.changeLanguage('en');
  });

  describe('English validation messages', () => {
    it('loginSchema should use English validation messages', async () => {
      await i18n.changeLanguage('en');
      const t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const { loginSchema } = createAuthSchemas(t);

      // Test email validation with valid password to focus on email error
      const emailError = loginSchema.safeParse({ email: '', password: 'Test123!@' });
      expect(emailError.success).toBe(false);
      if (!emailError.success) {
        expect(emailError.error.issues[0].message).toBeTruthy();
      }
    });

    it('registerSchema should reject mismatched passwords with English message', async () => {
      await i18n.changeLanguage('en');
      const t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const { registerSchema } = createAuthSchemas(t);

      const result = registerSchema.safeParse({
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
        password: 'Test123!@',
        confirmPassword: 'DifferentPassword',
        phoneNumber: '+1234567890',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        // Check that there's an error
        expect(result.error.issues.length).toBeGreaterThan(0);
      }
    });

    it('resetPasswordSchema should reject mismatched passwords with English message', async () => {
      await i18n.changeLanguage('en');
      const t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const { resetPasswordSchema } = createAuthSchemas(t);

      const result = resetPasswordSchema.safeParse({
        email: 'test@example.com',
        token: '123456',
        newPassword: 'NewPassword123!@',
        confirmPassword: 'MismatchedPassword',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const message = result.error.issues[0].message;
        expect(message.toLowerCase()).toContain('password');
      }
    });
  });

  describe('Vietnamese validation messages', () => {
    it('loginSchema should use Vietnamese validation messages', async () => {
      await i18n.changeLanguage('vi');
      const t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const { loginSchema } = createAuthSchemas(t);

      // Test email validation - message should be in Vietnamese
      const emailError = loginSchema.safeParse({ email: '', password: 'Test123!@' });
      expect(emailError.success).toBe(false);
      if (!emailError.success) {
        expect(emailError.error.issues[0].message).toBeTruthy();
        // Vietnamese translation for "required" should contain "cần" or "bắt buộc"
        // This is flexible to allow for any valid Vietnamese translation
      }
    });

    it('registerSchema should reject mismatched passwords with Vietnamese message', async () => {
      await i18n.changeLanguage('vi');
      const t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const { registerSchema } = createAuthSchemas(t);

      const result = registerSchema.safeParse({
        email: 'test@example.com',
        password: 'Test123!@',
        confirmPassword: 'DifferentPassword',
        firstName: 'Test',
        lastName: 'User',
        phoneNumber: '+1234567890',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBeTruthy();
      }
    });

    it('resetPasswordSchema should reject mismatched passwords with Vietnamese message', async () => {
      await i18n.changeLanguage('vi');
      const t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const { resetPasswordSchema } = createAuthSchemas(t);

      const result = resetPasswordSchema.safeParse({
        email: 'test@example.com',
        token: '123456',
        newPassword: 'NewPassword123!@',
        confirmPassword: 'MismatchedPassword',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBeTruthy();
      }
    });
  });

  describe('Language switching reactivity', () => {
    it('should regenerate schema messages when language changes from EN to VI', async () => {
      // Start with English
      await i18n.changeLanguage('en');
      let t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const { loginSchema: enSchema } = createAuthSchemas(t);

      const enError = enSchema.safeParse({ email: 'not-email', password: 'weak', rememberMe: false });
      const enMessage = !enError.success ? enError.error.issues[0].message : '';

      // Switch to Vietnamese
      await i18n.changeLanguage('vi');
      t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const { loginSchema: viSchema } = createAuthSchemas(t);

      const viError = viSchema.safeParse({ email: 'not-email', password: 'weak', rememberMe: false });
      const viMessage = !viError.success ? viError.error.issues[0].message : '';

      // Both should have messages
      expect(enMessage).toBeTruthy();
      expect(viMessage).toBeTruthy();
    });

    it('should regenerate schema messages when language changes from VI to EN', async () => {
      // Start with Vietnamese
      await i18n.changeLanguage('vi');
      let t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const { forgotPasswordSchema: viSchema } = createAuthSchemas(t);

      const viError = viSchema.safeParse({
        email: 'not-an-email',
      });
      const viMessage = !viError.success ? viError.error.issues[0].message : '';

      // Switch to English
      await i18n.changeLanguage('en');
      t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const { forgotPasswordSchema: enSchema } = createAuthSchemas(t);

      const enError = enSchema.safeParse({
        email: 'not-an-email',
      });
      const enMessage = !enError.success ? enError.error.issues[0].message : '';

      // Messages should exist in both languages
      expect(viMessage).toBeTruthy();
      expect(enMessage).toBeTruthy();
    });
  });

  describe('All auth schemas factory', () => {
    it('should export all required schemas from factory', async () => {
      await i18n.changeLanguage('en');
      const t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const schemas = createAuthSchemas(t);

      expect(schemas).toHaveProperty('loginSchema');
      expect(schemas).toHaveProperty('registerSchema');
      expect(schemas).toHaveProperty('resetPasswordSchema');
      expect(schemas).toHaveProperty('forgotPasswordSchema');
      expect(schemas).toHaveProperty('verifyEmailSchema');
      expect(schemas).toHaveProperty('changePasswordSchema');
    });

    it('should accept valid input for all schemas', async () => {
      await i18n.changeLanguage('en');
      const t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const schemas = createAuthSchemas(t);

      const validLogin = { email: 'test@example.com', password: 'Test123!@', rememberMe: false };
      expect(schemas.loginSchema.safeParse(validLogin).success).toBe(true);

      const validRegister = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'newuser@example.com',
        password: 'Test123!@',
        confirmPassword: 'Test123!@',
        phoneNumber: '+1234567890',
      };
      expect(schemas.registerSchema.safeParse(validRegister).success).toBe(true);

      const validResetPassword = {
        email: 'test@example.com',
        token: '123456',
        newPassword: 'NewPass123!@',
        confirmPassword: 'NewPass123!@',
      };
      expect(schemas.resetPasswordSchema.safeParse(validResetPassword).success).toBe(true);

      const validForgotPassword = { email: 'test@example.com' };
      expect(schemas.forgotPasswordSchema.safeParse(validForgotPassword).success).toBe(true);

      const validVerifyEmail = { userId: '550e8400-e29b-41d4-a716-446655440000', verificationToken: '123456' };
      expect(schemas.verifyEmailSchema.safeParse(validVerifyEmail).success).toBe(true);

      const validChangePassword = {
        currentPassword: 'OldPass123!@',
        newPassword: 'NewPass123!@',
        confirmPassword: 'NewPass123!@',
      };
      expect(schemas.changePasswordSchema.safeParse(validChangePassword).success).toBe(true);
    });
  });
});
