/**
 * Zod schemas for tasks module
 */

import { z } from 'zod';
import { stringField } from '../../../core/utils/validation.utils';
import { TaskPriority, TaskStatus } from '../types/task.types';

export const createTaskSchema = z.object({
  organizationId: z.string().uuid('Invalid organization ID'),
  teamId: z.string().uuid('Invalid team ID').optional(),
  title: stringField('Task title', 1, 200),
  description: z.string().max(5000, 'Description must be at most 5000 characters').optional(),
  priority: z.nativeEnum(TaskPriority),
  assigneeId: z.string().uuid('Invalid assignee ID').optional(),
  dueDate: z.string().datetime().optional(),
});

export const updateTaskSchema = z.object({
  title: stringField('Task title', 1, 200),
  description: z.string().max(5000, 'Description must be at most 5000 characters').optional(),
  priority: z.nativeEnum(TaskPriority),
  dueDate: z.string().datetime().optional().or(z.literal('')),
});

export const assignTaskSchema = z.object({
  assigneeId: z.string().uuid('Invalid assignee ID'),
});

export const changeStatusSchema = z.object({
  status: z.nativeEnum(TaskStatus),
});

export const addCommentSchema = z.object({
  content: stringField('Comment', 1, 2000),
});

export const updateCommentSchema = z.object({
  content: stringField('Comment', 1, 2000),
});

export const addChecklistItemSchema = z.object({
  description: stringField('Checklist item', 1, 200),
});

export type CreateTaskFormValues = z.infer<typeof createTaskSchema>;
export type UpdateTaskFormValues = z.infer<typeof updateTaskSchema>;
export type AssignTaskFormValues = z.infer<typeof assignTaskSchema>;
export type ChangeStatusFormValues = z.infer<typeof changeStatusSchema>;
export type AddCommentFormValues = z.infer<typeof addCommentSchema>;
export type UpdateCommentFormValues = z.infer<typeof updateCommentSchema>;
export type AddChecklistItemFormValues = z.infer<typeof addChecklistItemSchema>;
