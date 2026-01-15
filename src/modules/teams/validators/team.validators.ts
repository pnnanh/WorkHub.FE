/**
 * Zod schemas for teams module
 */

import { z } from 'zod';
import { stringField } from '../../../core/utils/validation.utils';

export const createTeamSchema = z.object({
  organizationId: z.string().uuid('Invalid organization ID'),
  name: stringField('Team name', 1, 100),
  description: z.string().max(500, 'Description must be at most 500 characters').optional(),
  leadId: z.string().uuid('Invalid lead user ID').optional(),
});

export const updateTeamSchema = z.object({
  name: stringField('Team name', 1, 100),
  description: z.string().max(500, 'Description must be at most 500 characters').optional(),
});

export const addTeamMemberSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
});

export const transferLeadSchema = z.object({
  newLeadId: z.string().uuid('Invalid user ID'),
});

export type CreateTeamFormValues = z.infer<typeof createTeamSchema>;
export type UpdateTeamFormValues = z.infer<typeof updateTeamSchema>;
export type AddTeamMemberFormValues = z.infer<typeof addTeamMemberSchema>;
export type TransferLeadFormValues = z.infer<typeof transferLeadSchema>;
