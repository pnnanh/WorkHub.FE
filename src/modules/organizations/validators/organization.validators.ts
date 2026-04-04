/**
 * Zod schemas for organizations module
 */

import { z } from 'zod';
import type { TFunction } from 'i18next';
import { stringField } from '../../../core/utils/validation.utils';
import { OrganizationMemberRole } from '../types/organization.types';

type OrganizationsTranslator = TFunction<'organizations'>;

const buildOrganizationSchemas = (t: OrganizationsTranslator) => {
  const message = (key: string, defaultValue: string, options?: Record<string, unknown>) =>
    t(key, { defaultValue, ...options });

  const orgName = t('form.name', { defaultValue: 'Organization name' });
  const description = t('form.description', { defaultValue: 'Description' });
  const industry = t('form.industry', { defaultValue: 'Industry' });
  const logoUrl = t('form.logoUrl', { defaultValue: 'Logo URL' });

  const createOrganizationSchema = z.object({
    name: stringField(orgName, 1, 100, {
      min: message('validation.requiredField', '{{field}} is required', { field: orgName }),
      max: message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: orgName, max: 100 }),
    }),
    description: z.string().max(500, message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: description, max: 500 })).optional(),
    industry: z.string().max(100, message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: industry, max: 100 })).optional(),
    logoUrl: z.string().url(message('validation.invalidUrl', '{{field}} must be a valid URL', { field: logoUrl })).optional().or(z.literal('')),
  });

  const updateOrganizationSchema = z.object({
    name: stringField(orgName, 1, 100, {
      min: message('validation.requiredField', '{{field}} is required', { field: orgName }),
      max: message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: orgName, max: 100 }),
    }),
    description: z.string().max(500, message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: description, max: 500 })).optional(),
    industry: z.string().max(100, message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: industry, max: 100 })).optional(),
    logoUrl: z.string().url(message('validation.invalidUrl', '{{field}} must be a valid URL', { field: logoUrl })).optional().or(z.literal('')),
  });

  const addMemberSchema = z.object({
    userId: z.string().uuid(message('validation.invalidUserId', 'Invalid user ID')),
    role: z.nativeEnum(OrganizationMemberRole),
  });

  const updateMemberRoleSchema = z.object({
    role: z.nativeEnum(OrganizationMemberRole),
  });

  return {
    createOrganizationSchema,
    updateOrganizationSchema,
    addMemberSchema,
    updateMemberRoleSchema,
  };
};

const defaultTranslator = ((key: string, options?: Record<string, unknown>) =>
  String(options?.defaultValue ?? key)) as unknown as OrganizationsTranslator;

const defaultSchemas = buildOrganizationSchemas(defaultTranslator);

export const {
  createOrganizationSchema,
  updateOrganizationSchema,
  addMemberSchema,
  updateMemberRoleSchema,
} = defaultSchemas;

export const createOrganizationSchemas = (t: OrganizationsTranslator) => buildOrganizationSchemas(t);

export type CreateOrganizationFormValues = z.infer<typeof createOrganizationSchema>;
export type UpdateOrganizationFormValues = z.infer<typeof updateOrganizationSchema>;
export type AddMemberFormValues = z.infer<typeof addMemberSchema>;
export type UpdateMemberRoleFormValues = z.infer<typeof updateMemberRoleSchema>;
