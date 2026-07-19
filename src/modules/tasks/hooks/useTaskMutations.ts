/**
 * Mutation hooks for task operations
 */

import { createClientApiError, ensureApiResponseSuccess, unwrapApiResponse, useApiMutation } from '../../../core/hooks/useApi';
import type { ApiError } from '../../../core/types/api.types';
import {
  createTask,
  updateTask,
  assignTask,
  changeTaskStatus,
  addComment,
  updateComment,
  deleteComment,
  addChecklistItem,
  toggleChecklistItem,
  reorderChecklistItems,
  addTaskLabel,
  removeTaskLabel,
  bulkUpdateTaskStatus,
  bulkAssignTasks,
  bulkCancelTasks,
  bulkDeleteTasks,
  reopenTask,
  addTaskBlocker,
  removeTaskBlocker,
  addReminder,
  deleteReminder,
  addTaskAttachment,
  duplicateTask,
  deleteTask,
} from '../api';
import { taskKeys } from '../api/queryKeys';
import type {
  CreateTaskRequest,
  UpdateTaskRequest,
  AssignTaskRequest,
  ChangeStatusRequest,
  AddCommentRequest,
  UpdateCommentRequest,
  AddChecklistItemRequest,
  ReorderChecklistRequest,
  AddTaskLabelRequest,
  BulkUpdateTaskStatusRequest,
  BulkAssignTasksRequest,
  BulkCancelTasksRequest,
  BulkDeleteTasksRequest,
  AddTaskBlockerRequest,
  AddReminderRequest,
  TaskAttachment,
  AddAttachmentRequest,
} from '../types';

export const useCreateTask = () => {
  return useApiMutation<{ id: string }, ApiError, CreateTaskRequest>({
    mutationFn: async (payload) => {
      const response = await createTask(payload);
      return unwrapApiResponse(response, 'Failed to create task');
    },
    meta: {
      invalidateQueries: [taskKeys.all()],
    },
  });
};

export const useUpdateTask = (id?: string) => {
  return useApiMutation<void, ApiError, UpdateTaskRequest>({
    mutationFn: async (payload) => {
      if (!id) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await updateTask(id, payload);
      ensureApiResponseSuccess(response, 'Failed to update task');
    },
    meta: {
      invalidateQueries: [taskKeys.detail(id), taskKeys.all()],
    },
  });
};

export const useAssignTask = (id?: string) => {
  return useApiMutation<void, ApiError, AssignTaskRequest>({
    mutationFn: async (payload) => {
      if (!id) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await assignTask(id, payload);
      ensureApiResponseSuccess(response, 'Failed to assign task');
    },
    meta: {
      invalidateQueries: [taskKeys.detail(id), taskKeys.all()],
    },
  });
};

export const useChangeTaskStatus = (id?: string) => {
  return useApiMutation<void, ApiError, ChangeStatusRequest>({
    mutationFn: async (payload) => {
      if (!id) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await changeTaskStatus(id, payload);
      ensureApiResponseSuccess(response, 'Failed to change status');
    },
    meta: {
      invalidateQueries: [taskKeys.detail(id), taskKeys.all()],
    },
  });
};

export const useAddComment = (taskId?: string) => {
  return useApiMutation<void, ApiError, AddCommentRequest>({
    mutationFn: async (payload) => {
      if (!taskId) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await addComment(taskId, payload);
      ensureApiResponseSuccess(response, 'Failed to add comment');
    },
    meta: {
      invalidateQueries: [taskKeys.detail(taskId), taskKeys.comments(taskId)],
    },
  });
};

export const useUpdateComment = (taskId?: string) => {
  return useApiMutation<void, ApiError, { commentId: string; payload: UpdateCommentRequest }>({
    mutationFn: async ({ commentId, payload }) => {
      if (!taskId) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await updateComment(taskId, commentId, payload);
      ensureApiResponseSuccess(response, 'Failed to update comment');
    },
    meta: {
      invalidateQueries: [taskKeys.detail(taskId)],
    },
  });
};

export const useDeleteComment = (taskId?: string) => {
  return useApiMutation<void, ApiError, string>({
    mutationFn: async (commentId) => {
      if (!taskId) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await deleteComment(taskId, commentId);
      ensureApiResponseSuccess(response, 'Failed to delete comment');
    },
    meta: {
      invalidateQueries: [taskKeys.detail(taskId)],
    },
  });
};

export const useAddChecklistItem = (taskId?: string) => {
  return useApiMutation<void, ApiError, AddChecklistItemRequest>({
    mutationFn: async (payload) => {
      if (!taskId) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await addChecklistItem(taskId, payload);
      ensureApiResponseSuccess(response, 'Failed to add checklist item');
    },
    meta: {
      invalidateQueries: [taskKeys.detail(taskId)],
    },
  });
};

export const useToggleChecklistItem = (taskId?: string) => {
  return useApiMutation<void, ApiError, string>({
    mutationFn: async (itemId) => {
      if (!taskId) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await toggleChecklistItem(taskId, itemId);
      ensureApiResponseSuccess(response, 'Failed to toggle checklist item');
    },
    meta: {
      invalidateQueries: [taskKeys.detail(taskId)],
    },
  });
};

export const useReorderChecklistItems = (taskId?: string) => {
  return useApiMutation<void, ApiError, ReorderChecklistRequest>({
    mutationFn: async (payload) => {
      if (!taskId) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await reorderChecklistItems(taskId, payload);
      ensureApiResponseSuccess(response, 'Failed to reorder checklist items');
    },
    meta: {
      invalidateQueries: [taskKeys.detail(taskId)],
    },
  });
};

export const useAddTaskLabel = (taskId?: string) => {
  return useApiMutation<void, ApiError, AddTaskLabelRequest>({
    mutationFn: async (payload) => {
      if (!taskId) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await addTaskLabel(taskId, payload);
      ensureApiResponseSuccess(response, 'Failed to add task label');
    },
    meta: {
      invalidateQueries: [taskKeys.detail(taskId), taskKeys.labels(taskId), taskKeys.all()],
    },
  });
};

export const useRemoveTaskLabel = (taskId?: string) => {
  return useApiMutation<void, ApiError, string>({
    mutationFn: async (labelId) => {
      if (!taskId) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await removeTaskLabel(taskId, labelId);
      ensureApiResponseSuccess(response, 'Failed to remove task label');
    },
    meta: {
      invalidateQueries: [taskKeys.detail(taskId), taskKeys.labels(taskId), taskKeys.all()],
    },
  });
};

export const useAddReminder = (taskId?: string) => {
  return useApiMutation<void, ApiError, AddReminderRequest>({
    mutationFn: async (payload) => {
      if (!taskId) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await addReminder(taskId, payload);
      ensureApiResponseSuccess(response, 'Failed to add reminder');
    },
    meta: {
      invalidateQueries: [taskKeys.detail(taskId)],
    },
  });
};

export const useDeleteReminder = (taskId?: string) => {
  return useApiMutation<void, ApiError, void>({
    mutationFn: async () => {
      if (!taskId) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await deleteReminder(taskId);
      ensureApiResponseSuccess(response, 'Failed to delete reminder');
    },
    meta: {
      invalidateQueries: [taskKeys.detail(taskId)],
    },
  });
};

export const useAddTaskAttachment= (taskId?: string) => {
  return useApiMutation<TaskAttachment, ApiError, AddAttachmentRequest>({
    mutationFn: async (payload) => {
      if (!taskId) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await addTaskAttachment(taskId, payload);
      return unwrapApiResponse(response, 'Failed to add attachment');
    },
    meta: {
      invalidateQueries: [taskKeys.detail(taskId), taskKeys.attachments(taskId)],
    },
  });
};

export const useDuplicateTask = () => {
  return useApiMutation<{ id: string }, ApiError, string>({
    mutationFn: async (taskId) => {
      const response = await duplicateTask(taskId);
      return unwrapApiResponse(response, 'Failed to duplicate task');
    },
    meta: {
      invalidateQueries: [taskKeys.all()],
    },
  });
};

export const useDeleteTask = () => {
  return useApiMutation<void, ApiError, string>({
    mutationFn: async (taskId) => {
      const response = await deleteTask(taskId);
      ensureApiResponseSuccess(response, 'Failed to delete task');
    },
    meta: {
      invalidateQueries: [taskKeys.all()],
    },
  });
};

export const useBulkUpdateTaskStatus = () => {
  return useApiMutation<void, ApiError, BulkUpdateTaskStatusRequest>({
    mutationFn: async (payload) => {
      const response = await bulkUpdateTaskStatus(payload);
      ensureApiResponseSuccess(response, 'Failed to bulk update task status');
    },
    meta: {
      invalidateQueries: [taskKeys.all(), taskKeys.statistics()],
    },
  });
};

export const useBulkAssignTasks = () => {
  return useApiMutation<void, ApiError, BulkAssignTasksRequest>({
    mutationFn: async (payload) => {
      const response = await bulkAssignTasks(payload);
      ensureApiResponseSuccess(response, 'Failed to bulk assign tasks');
    },
    meta: {
      invalidateQueries: [taskKeys.all(), taskKeys.statistics()],
    },
  });
};

export const useBulkCancelTasks = () => {
  return useApiMutation<void, ApiError, BulkCancelTasksRequest>({
    mutationFn: async (payload) => {
      const response = await bulkCancelTasks(payload);
      ensureApiResponseSuccess(response, 'Failed to bulk cancel tasks');
    },
    meta: {
      invalidateQueries: [taskKeys.all(), taskKeys.statistics()],
    },
  });
};

export const useBulkDeleteTasks = () => {
  return useApiMutation<void, ApiError, BulkDeleteTasksRequest>({
    mutationFn: async (payload) => {
      const response = await bulkDeleteTasks(payload);
      ensureApiResponseSuccess(response, 'Failed to bulk delete tasks');
    },
    meta: {
      invalidateQueries: [taskKeys.all(), taskKeys.statistics()],
    },
  });
};

export const useReopenTask = (id?: string) => {
  return useApiMutation<void, ApiError, void>({
    mutationFn: async () => {
      if (!id) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await reopenTask(id);
      ensureApiResponseSuccess(response, 'Failed to reopen task');
    },
    meta: {
      invalidateQueries: [taskKeys.detail(id), taskKeys.all(), taskKeys.statistics()],
    },
  });
};

export const useAddTaskBlocker = (taskId?: string) => {
  return useApiMutation<void, ApiError, AddTaskBlockerRequest>({
    mutationFn: async (payload) => {
      if (!taskId) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await addTaskBlocker(taskId, payload);
      ensureApiResponseSuccess(response, 'Failed to add task blocker');
    },
    meta: {
      invalidateQueries: [taskKeys.detail(taskId), taskKeys.blockers(taskId), taskKeys.all()],
    },
  });
};

export const useRemoveTaskBlocker = (taskId?: string) => {
  return useApiMutation<void, ApiError, string>({
    mutationFn: async (blockerTaskId) => {
      if (!taskId) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await removeTaskBlocker(taskId, blockerTaskId);
      ensureApiResponseSuccess(response, 'Failed to remove task blocker');
    },
    meta: {
      invalidateQueries: [taskKeys.detail(taskId), taskKeys.blockers(taskId), taskKeys.all()],
    },
  });
};
