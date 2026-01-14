/**
 * Zod schemas for users module
 */

import { z } from 'zod';
import { phoneField, stringField } from '../../../core/utils/validation.utils';
import { UserStatus } from '../types/user.types';

export const updateProfileSchema = z.object({
  firstName: stringField('First name', 1, 100),
  lastName: stringField('Last name', 1, 100),
  phoneNumber: phoneField().optional(),
  avatar: z.string().url('Avatar must be a valid URL').optional(),
  bio: z.string().max(500, 'Bio must be at most 500 characters').optional(),
});

export const usersListFilterSchema = z.object({
  search: z.string().max(200).optional(),
  status: z.nativeEnum(UserStatus).optional(),
  pageNumber: z.number().int().positive().optional(),
  pageSize: z.number().int().positive().optional(),
});

export type UpdateProfileFormValues = z.infer<typeof updateProfileSchema>;
export type UsersListFilterValues = z.infer<typeof usersListFilterSchema>;
