/**
 * Zod schemas for authentication flows
 */

import { z } from 'zod';
import { emailField, passwordField, phoneField, stringField } from '../../../core/utils/validation.utils';

export const loginSchema = z.object({
  email: emailField(),
  password: passwordField(),
  rememberMe: z.boolean(),
});

export const registerSchema = z
  .object({
    firstName: stringField('First name', 1, 100),
    lastName: stringField('Last name', 1, 100),
    email: emailField(),
    password: passwordField(),
    confirmPassword: passwordField(),
    phoneNumber: phoneField(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: emailField(),
});

export const resetPasswordSchema = z
  .object({
    email: emailField(),
    token: stringField('Reset token', 6, 200),
    newPassword: passwordField(),
    confirmPassword: passwordField(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const verifyEmailSchema = z.object({
  userId: z.uuid('Invalid user id'),
  verificationToken: stringField('Verification token', 6, 200),
});

export const changePasswordSchema = z
  .object({
    currentPassword: passwordField(),
    newPassword: passwordField(),
    confirmPassword: passwordField(),
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'New password must be different',
    path: ['newPassword'],
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export default {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  changePasswordSchema,
};
