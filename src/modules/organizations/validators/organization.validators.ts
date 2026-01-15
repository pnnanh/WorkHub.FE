/**
 * Zod schemas for organizations module
 */

import { z } from 'zod';
import { stringField } from '../../../core/utils/validation.utils';
import { OrganizationMemberRole } from '../types/organization.types';

export const createOrganizationSchema = z.object({
  name: stringField('Organization name', 1, 100),
  description: z.string().max(500, 'Description must be at most 500 characters').optional(),
  industry: z.string().max(100, 'Industry must be at most 100 characters').optional(),
  logoUrl: z.string().url('Logo must be a valid URL').optional().or(z.literal('')),
});

export const updateOrganizationSchema = z.object({
  name: stringField('Organization name', 1, 100),
  description: z.string().max(500, 'Description must be at most 500 characters').optional(),
  industry: z.string().max(100, 'Industry must be at most 100 characters').optional(),
  logoUrl: z.string().url('Logo must be a valid URL').optional().or(z.literal('')),
});

export const addMemberSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  role: z.nativeEnum(OrganizationMemberRole),
});

export const updateMemberRoleSchema = z.object({
  role: z.nativeEnum(OrganizationMemberRole),
});

export type CreateOrganizationFormValues = z.infer<typeof createOrganizationSchema>;
export type UpdateOrganizationFormValues = z.infer<typeof updateOrganizationSchema>;
export type AddMemberFormValues = z.infer<typeof addMemberSchema>;
export type UpdateMemberRoleFormValues = z.infer<typeof updateMemberRoleSchema>;
