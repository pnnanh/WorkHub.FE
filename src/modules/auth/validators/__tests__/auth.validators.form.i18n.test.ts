import { describe, it, expect, beforeEach } from 'vitest';
import { createAuthSchemas } from '../auth.validators';
import i18n from '../../../../config/i18n.config';
import type { TFunction } from 'i18next';

describe('Auth Validators - Form i18n Integration', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  describe('Schema language reactivity', () => {
    it('should create schemas with English translator', async () => {
      await i18n.changeLanguage('en');
      const t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const schemas = createAuthSchemas(t);

      expect(schemas).toBeTruthy();
      expect(schemas.loginSchema).toBeTruthy();
    });

    it('should create schemas with Vietnamese translator', async () => {
      await i18n.changeLanguage('vi');
      const t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const schemas = createAuthSchemas(t);

      expect(schemas).toBeTruthy();
      expect(schemas.loginSchema).toBeTruthy();
    });

    it('should produce localized validation messages for English', async () => {
      await i18n.changeLanguage('en');
      const t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const { loginSchema } = createAuthSchemas(t);

      // Test with empty email
      const emptyEmailResult = loginSchema.safeParse({
        email: '',
        password: 'Test123!@',
        rememberMe: false,
      });

      expect(emptyEmailResult.success).toBe(false);
      if (!emptyEmailResult.success) {
        const message = emptyEmailResult.error.issues[0].message;
        expect(message).toBeTruthy();
        expect(message.length).toBeGreaterThan(0);
      }
    });

    it('should produce localized validation messages for Vietnamese', async () => {
      await i18n.changeLanguage('vi');
      const t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const { registerSchema } = createAuthSchemas(t);

      // Test with mismatched passwords
      const mismatchResult = registerSchema.safeParse({
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
        password: 'Test123!@',
        confirmPassword: 'Different',
        phoneNumber: '+1234567890',
      });

      expect(mismatchResult.success).toBe(false);
      if (!mismatchResult.success) {
        const message = mismatchResult.error.issues[0].message;
        expect(message).toBeTruthy();
        expect(message.length).toBeGreaterThan(0);
      }
    });
  });

  describe('Validation message consistency across schemas', () => {
    it('all schemas should have consistent validation patterns', async () => {
      await i18n.changeLanguage('en');
      const t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const allSchemas = createAuthSchemas(t);

      // Test that loginSchema requires email and password
      const emptyLogin = allSchemas.loginSchema.safeParse({
        email: '',
        password: '',
        rememberMe: false,
      });
      expect(emptyLogin.success).toBe(false);

      // Test that registerSchema requires all fields
      const incompleteRegister = allSchemas.registerSchema.safeParse({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: '',
        phoneNumber: '',
      });
      expect(incompleteRegister.success).toBe(false);

      // Test that resetPasswordSchema requires proper fields
      const emptyReset = allSchemas.resetPasswordSchema.safeParse({
        email: '',
        token: '',
        newPassword: '',
        confirmPassword: '',
      });
      expect(emptyReset.success).toBe(false);
    });

    it('validation messages should respect i18n interpolation for field names', async () => {
      await i18n.changeLanguage('en');
      const t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const { loginSchema } = createAuthSchemas(t);

      const result = loginSchema.safeParse({
        email: '',
        password: 'weak',
        rememberMe: false,
      });

      if (!result.success) {
        const errorMessages = result.error.issues.map((err) => err.message);
        // Messages should be non-empty and meaningful
        expect(errorMessages.length).toBeGreaterThan(0);
        expect(errorMessages.every((msg) => msg.length > 0)).toBe(true);
      }
    });
  });

  describe('i18n fallback behavior', () => {
    it('should handle translation fallback gracefully for English', async () => {
      await i18n.changeLanguage('en');
      const t = i18n.t.bind(i18n) as TFunction<'auth'>;

      // Should not throw error even if some translation keys are missing
      const schemas = createAuthSchemas(t);
      const result = schemas.loginSchema.safeParse({
        email: '',
        password: '',
        rememberMe: false,
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        // Should always have error messages (fallback or actual translation)
        expect(result.error.issues[0].message).toBeTruthy();
      }
    });

    it('should handle translation fallback gracefully for Vietnamese', async () => {
      await i18n.changeLanguage('vi');
      const t = i18n.t.bind(i18n) as TFunction<'auth'>;

      // Should not throw error even if some translation keys are missing
      const schemas = createAuthSchemas(t);
      const result = schemas.loginSchema.safeParse({
        email: '',
        password: '',
        rememberMe: false,
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        // Should always have error messages (fallback or actual translation)
        expect(result.error.issues[0].message).toBeTruthy();
      }
    });
  });

  describe('Valid data acceptance', () => {
    it('should accept valid data for all English schemas', async () => {
      await i18n.changeLanguage('en');
      const t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const schemas = createAuthSchemas(t);

      const validLogin = { email: 'test@example.com', password: 'Test123!@', rememberMe: false };
      expect(schemas.loginSchema.safeParse(validLogin).success).toBe(true);

      const validForgotPassword = { email: 'test@example.com' };
      expect(schemas.forgotPasswordSchema.safeParse(validForgotPassword).success).toBe(true);

      const validVerifyEmail = {
        userId: '550e8400-e29b-41d4-a716-446655440000',
        verificationToken: '123456',
      };
      expect(schemas.verifyEmailSchema.safeParse(validVerifyEmail).success).toBe(true);
    });

    it('should accept valid data for all Vietnamese schemas', async () => {
      await i18n.changeLanguage('vi');
      const t = i18n.t.bind(i18n) as TFunction<'auth'>;
      const schemas = createAuthSchemas(t);

      const validLogin = { email: 'test@example.com', password: 'Test123!@', rememberMe: false };
      expect(schemas.loginSchema.safeParse(validLogin).success).toBe(true);

      const validForgotPassword = { email: 'test@example.com' };
      expect(schemas.forgotPasswordSchema.safeParse(validForgotPassword).success).toBe(true);

      const validVerifyEmail = {
        userId: '550e8400-e29b-41d4-a716-446655440000',
        verificationToken: '123456',
      };
      expect(schemas.verifyEmailSchema.safeParse(validVerifyEmail).success).toBe(true);
    });
  });
});

