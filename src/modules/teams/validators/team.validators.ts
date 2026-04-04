/**
 * Zod schemas for teams module
 */

import { z } from 'zod';
import type { TFunction } from 'i18next';
import { stringField } from '../../../core/utils/validation.utils';

type TeamsTranslator = TFunction<'teams'>;

const buildTeamSchemas = (t: TeamsTranslator) => {
  const message = (key: string, defaultValue: string, options?: Record<string, unknown>) =>
    t(key, { defaultValue, ...options });

  const teamName = t('form.name', { defaultValue: 'Team name' });
  const description = t('form.description', { defaultValue: 'Description' });

  const createTeamSchema = z.object({
    organizationId: z.string().uuid(message('validation.invalidOrganizationId', 'Invalid organization ID')),
    name: stringField(teamName, 1, 100, {
      min: message('validation.requiredField', '{{field}} is required', { field: teamName }),
      max: message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: teamName, max: 100 }),
    }),
    description: z.string().max(500, message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: description, max: 500 })).optional(),
    leadId: z.string().uuid(message('validation.invalidLeadUserId', 'Invalid lead user ID')).optional(),
  });

  const updateTeamSchema = z.object({
    name: stringField(teamName, 1, 100, {
      min: message('validation.requiredField', '{{field}} is required', { field: teamName }),
      max: message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: teamName, max: 100 }),
    }),
    description: z.string().max(500, message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: description, max: 500 })).optional(),
  });

  const addTeamMemberSchema = z.object({
    userId: z.string().uuid(message('validation.invalidUserId', 'Invalid user ID')),
  });

  const transferLeadSchema = z.object({
    newLeadId: z.string().uuid(message('validation.invalidUserId', 'Invalid user ID')),
  });

  return {
    createTeamSchema,
    updateTeamSchema,
    addTeamMemberSchema,
    transferLeadSchema,
  };
};

const defaultTranslator = ((key: string, options?: Record<string, unknown>) =>
  String(options?.defaultValue ?? key)) as unknown as TeamsTranslator;

const defaultSchemas = buildTeamSchemas(defaultTranslator);

export const {
  createTeamSchema,
  updateTeamSchema,
  addTeamMemberSchema,
  transferLeadSchema,
} = defaultSchemas;

export const createTeamSchemas = (t: TeamsTranslator) => buildTeamSchemas(t);

export type CreateTeamFormValues = z.infer<typeof createTeamSchema>;
export type UpdateTeamFormValues = z.infer<typeof updateTeamSchema>;
export type AddTeamMemberFormValues = z.infer<typeof addTeamMemberSchema>;
export type TransferLeadFormValues = z.infer<typeof transferLeadSchema>;
