/**
 * Zod schemas for tasks module
 */

import { z } from 'zod';
import type { TFunction } from 'i18next';
import { stringField } from '../../../core/utils/validation.utils';
import { TaskPriority, TaskStatus } from '../types/task.types';

type TasksTranslator = TFunction<'tasks'>;

const buildTaskSchemas = (t: TasksTranslator) => {
  const message = (key: string, defaultValue: string, options?: Record<string, unknown>) =>
    t(key, { defaultValue, ...options });

  const titleLabel = t('form.title', { defaultValue: 'Task title' });
  const descriptionLabel = t('form.description', { defaultValue: 'Description' });

  const createTaskSchema = z.object({
    organizationId: z.string().uuid(message('validation.invalidOrganizationId', 'Invalid organization ID')),
    teamId: z.string().uuid(message('validation.invalidTeamId', 'Invalid team ID')).optional(),
    title: stringField(titleLabel, 1, 200, {
      min: message('validation.requiredField', '{{field}} is required', { field: titleLabel }),
      max: message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: titleLabel, max: 200 }),
    }),
    description: z.string().max(5000, message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: descriptionLabel, max: 5000 })).optional(),
    priority: z.nativeEnum(TaskPriority),
    assigneeId: z.string().uuid(message('validation.invalidAssigneeId', 'Invalid assignee ID')).optional(),
    dueDate: z.string().datetime().optional(),
  });

  const updateTaskSchema = z.object({
    title: stringField(titleLabel, 1, 200, {
      min: message('validation.requiredField', '{{field}} is required', { field: titleLabel }),
      max: message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: titleLabel, max: 200 }),
    }),
    description: z.string().max(5000, message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: descriptionLabel, max: 5000 })).optional(),
    priority: z.nativeEnum(TaskPriority),
    dueDate: z.string().datetime().optional().or(z.literal('')),
  });

  const assignTaskSchema = z.object({
    assigneeId: z.string().uuid(message('validation.invalidAssigneeId', 'Invalid assignee ID')),
  });

  const changeStatusSchema = z.object({
    status: z.nativeEnum(TaskStatus),
  });

  const addCommentSchema = z.object({
    content: stringField(t('comments.title', { defaultValue: 'Comment' }), 1, 2000, {
      min: message('validation.requiredField', '{{field}} is required', { field: t('comments.title', { defaultValue: 'Comment' }) }),
      max: message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: t('comments.title', { defaultValue: 'Comment' }), max: 2000 }),
    }),
  });

  const updateCommentSchema = z.object({
    content: stringField(t('comments.title', { defaultValue: 'Comment' }), 1, 2000, {
      min: message('validation.requiredField', '{{field}} is required', { field: t('comments.title', { defaultValue: 'Comment' }) }),
      max: message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: t('comments.title', { defaultValue: 'Comment' }), max: 2000 }),
    }),
  });

  const addChecklistItemSchema = z.object({
    description: stringField(t('checklist.title', { defaultValue: 'Checklist item' }), 1, 200, {
      min: message('validation.requiredField', '{{field}} is required', { field: t('checklist.title', { defaultValue: 'Checklist item' }) }),
      max: message('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: t('checklist.title', { defaultValue: 'Checklist item' }), max: 200 }),
    }),
  });

  return {
    createTaskSchema,
    updateTaskSchema,
    assignTaskSchema,
    changeStatusSchema,
    addCommentSchema,
    updateCommentSchema,
    addChecklistItemSchema,
  };
};

const defaultTranslator = ((key: string, options?: Record<string, unknown>) =>
  String(options?.defaultValue ?? key)) as unknown as TasksTranslator;

const defaultSchemas = buildTaskSchemas(defaultTranslator);

export const {
  createTaskSchema,
  updateTaskSchema,
  assignTaskSchema,
  changeStatusSchema,
  addCommentSchema,
  updateCommentSchema,
  addChecklistItemSchema,
} = defaultSchemas;

export const createTaskSchemas = (t: TasksTranslator) => buildTaskSchemas(t);

export type CreateTaskFormValues = z.infer<typeof createTaskSchema>;
export type UpdateTaskFormValues = z.infer<typeof updateTaskSchema>;
export type AssignTaskFormValues = z.infer<typeof assignTaskSchema>;
export type ChangeStatusFormValues = z.infer<typeof changeStatusSchema>;
export type AddCommentFormValues = z.infer<typeof addCommentSchema>;
export type UpdateCommentFormValues = z.infer<typeof updateCommentSchema>;
export type AddChecklistItemFormValues = z.infer<typeof addChecklistItemSchema>;
