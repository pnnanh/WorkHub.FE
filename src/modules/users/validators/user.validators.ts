/**
 * Zod schemas for users module
 */

import { z } from 'zod';
import type { TFunction } from 'i18next';
import { phoneField, stringField } from '../../../core/utils/validation.utils';
import { UserStatus } from '../types/user.types';

type UsersTranslator = TFunction<'users'>;

const buildUserSchemas = (t: UsersTranslator) => {
  const message = (key: string, defaultValue: string, options?: Record<string, unknown>) =>
    t(key, { defaultValue, ...options });

  const updateProfileSchema = z.object({
    firstName: stringField(t('form.firstName', { defaultValue: 'First name' }), 1, 100, {
      min: message('validation.requiredField', '{{field}} is required', { field: t('form.firstName', { defaultValue: 'First name' }) }),
      max: message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: t('form.firstName', { defaultValue: 'First name' }), max: 100 }),
    }),
    lastName: stringField(t('form.lastName', { defaultValue: 'Last name' }), 1, 100, {
      min: message('validation.requiredField', '{{field}} is required', { field: t('form.lastName', { defaultValue: 'Last name' }) }),
      max: message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: t('form.lastName', { defaultValue: 'Last name' }), max: 100 }),
    }),
    phoneNumber: phoneField({
      invalid: message('validation.invalidPhoneNumber', 'Invalid phone number'),
    }).optional(),
    avatar: z.string().url(message('validation.invalidUrl', 'Avatar must be a valid URL')).optional(),
    bio: z.string().max(500, message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: t('form.bio', { defaultValue: 'Bio' }), max: 500 })).optional(),
  });

  const usersListFilterSchema = z.object({
    search: z.string().max(200).optional(),
    status: z.nativeEnum(UserStatus).optional(),
    pageNumber: z.number().int().positive().optional(),
    pageSize: z.number().int().positive().optional(),
  });

  return {
    updateProfileSchema,
    usersListFilterSchema,
  };
};

const defaultTranslator = ((key: string, options?: Record<string, unknown>) =>
  String(options?.defaultValue ?? key)) as unknown as UsersTranslator;

const defaultSchemas = buildUserSchemas(defaultTranslator);

export const { updateProfileSchema, usersListFilterSchema } = defaultSchemas;

export const createUserSchemas = (t: UsersTranslator) => buildUserSchemas(t);

export type UpdateProfileFormValues = z.infer<typeof updateProfileSchema>;
export type UsersListFilterValues = z.infer<typeof usersListFilterSchema>;
