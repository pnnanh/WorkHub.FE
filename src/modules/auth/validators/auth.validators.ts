/**
 * Zod schemas for authentication flows
 */

import { z } from 'zod';
import type { TFunction } from 'i18next';
import { emailField, passwordField, phoneField, stringField } from '../../../core/utils/validation.utils';

type AuthTranslator = TFunction<'auth'>;

const buildAuthSchemas = (t: AuthTranslator) => {
  const message = (key: string, defaultValue: string, options?: Record<string, unknown>) =>
    t(key, { defaultValue, ...options });

  const email = () =>
    emailField({
      invalid: message('validation.invalidEmailAddress', 'Invalid email address'),
      tooLong: message('validation.emailTooLong', 'Email is too long'),
    });

  const password = () =>
    passwordField(8, 128, {
      min: message('validation.passwordMin', 'Password must be at least 8 characters'),
      max: message('validation.passwordMax', 'Password must be at most 128 characters'),
      pattern: message('validation.passwordPattern', 'Password must include upper, lower, and number'),
    });

  const registerFirstName = () =>
    stringField(t('register.firstName'), 1, 100, {
      min: message('validation.requiredField', '{{field}} is required', { field: t('register.firstName') }),
      max: message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: t('register.firstName'), max: 100 }),
    });

  const registerLastName = () =>
    stringField(t('register.lastName'), 1, 100, {
      min: message('validation.requiredField', '{{field}} is required', { field: t('register.lastName') }),
      max: message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: t('register.lastName'), max: 100 }),
    });

  const verificationToken = () =>
    stringField(t('verifyEmail.token'), 6, 200, {
      min: message('validation.minLength', '{{field}} must be at least {{min}} characters', { field: t('verifyEmail.token'), min: 6 }),
      max: message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: t('verifyEmail.token'), max: 200 }),
    });

  const resetToken = () =>
    stringField(t('resetPassword.resetToken'), 6, 200, {
      min: message('validation.minLength', '{{field}} must be at least {{min}} characters', { field: t('resetPassword.resetToken'), min: 6 }),
      max: message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: t('resetPassword.resetToken'), max: 200 }),
    });

  const loginSchema = z.object({
    email: email(),
    password: password(),
    rememberMe: z.boolean(),
  });

  const registerSchema = z
    .object({
      firstName: registerFirstName(),
      lastName: registerLastName(),
      email: email(),
      password: password(),
      confirmPassword: password(),
      phoneNumber: phoneField({
        invalid: message('validation.invalidPhoneNumber', 'Invalid phone number'),
      }),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: message('validation.passwordsDoNotMatch', 'Passwords do not match'),
      path: ['confirmPassword'],
    });

  const forgotPasswordSchema = z.object({
    email: email(),
  });

  const resetPasswordSchema = z
    .object({
      email: email(),
      token: resetToken(),
      newPassword: password(),
      confirmPassword: password(),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: message('validation.passwordsDoNotMatch', 'Passwords do not match'),
      path: ['confirmPassword'],
    });

  const verifyEmailSchema = z.object({
    userId: z.uuid(message('validation.invalidUserId', 'Invalid user id')),
    verificationToken: verificationToken(),
  });

  const changePasswordSchema = z
    .object({
      currentPassword: password(),
      newPassword: password(),
      confirmPassword: password(),
    })
    .refine((data) => data.newPassword !== data.currentPassword, {
      message: message('validation.newPasswordMustBeDifferent', 'New password must be different'),
      path: ['newPassword'],
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: message('validation.passwordsDoNotMatch', 'Passwords do not match'),
      path: ['confirmPassword'],
    });

  return {
    loginSchema,
    registerSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
    verifyEmailSchema,
    changePasswordSchema,
  };
};

const defaultTranslator = ((key: string, options?: Record<string, unknown>) =>
  String(options?.defaultValue ?? key)) as unknown as AuthTranslator;

const defaultSchemas = buildAuthSchemas(defaultTranslator);

export const {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  changePasswordSchema,
} = defaultSchemas;

export const createAuthSchemas = (t: AuthTranslator) => buildAuthSchemas(t);

export default {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  changePasswordSchema,
};
