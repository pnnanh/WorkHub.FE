/**
 * Mutation hooks for task operations
 */

import { useApiMutation } from '../../../core/hooks/useApi';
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
  addReminder,
  deleteReminder,
  addTaskAttachment,
  duplicateTask,
  deleteTask,
} from '../api';
import type {
  CreateTaskRequest,
  UpdateTaskRequest,
  AssignTaskRequest,
  ChangeStatusRequest,
  AddCommentRequest,
  UpdateCommentRequest,
  AddChecklistItemRequest,
  Task,
  TaskComment,
  AddReminderRequest,
  TaskAttachment,
  AddAttachmentRequest,
} from '../types';

export const useCreateTask = () => {
  return useApiMutation<Task, Error, CreateTaskRequest>({
    mutationFn: async (payload) => {
      const response = await createTask(payload);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to create task');
      }
      return response.value;
    },
    meta: {
      invalidateQueries: [['tasks']],
    },
  });
};

export const useUpdateTask = (id?: string) => {
  return useApiMutation<void, Error, UpdateTaskRequest>({
    mutationFn: async (payload) => {
      if (!id) throw new Error('Task ID is required');
      const response = await updateTask(id, payload);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to update task');
      }
    },
    meta: {
      invalidateQueries: [['task', id], ['tasks']],
    },
  });
};

export const useAssignTask = (id?: string) => {
  return useApiMutation<void, Error, AssignTaskRequest>({
    mutationFn: async (payload) => {
      if (!id) throw new Error('Task ID is required');
      const response = await assignTask(id, payload);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to assign task');
      }
    },
    meta: {
      invalidateQueries: [['task', id], ['tasks']],
    },
  });
};

export const useChangeTaskStatus = (id?: string) => {
  return useApiMutation<void, Error, ChangeStatusRequest>({
    mutationFn: async (payload) => {
      if (!id) throw new Error('Task ID is required');
      const response = await changeTaskStatus(id, payload);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to change status');
      }
    },
    meta: {
      invalidateQueries: [['task', id], ['tasks']],
    },
  });
};

export const useAddComment = (taskId?: string) => {
  return useApiMutation<TaskComment, Error, AddCommentRequest>({
    mutationFn: async (payload) => {
      if (!taskId) throw new Error('Task ID is required');
      const response = await addComment(taskId, payload);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to add comment');
      }
      return response.value;
    },
    meta: {
      invalidateQueries: [['task', taskId]],
    },
  });
};

export const useUpdateComment = (taskId?: string) => {
  return useApiMutation<void, Error, { commentId: string; payload: UpdateCommentRequest }>({
    mutationFn: async ({ commentId, payload }) => {
      if (!taskId) throw new Error('Task ID is required');
      const response = await updateComment(taskId, commentId, payload);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to update comment');
      }
    },
    meta: {
      invalidateQueries: [['task', taskId]],
    },
  });
};

export const useDeleteComment = (taskId?: string) => {
  return useApiMutation<void, Error, string>({
    mutationFn: async (commentId) => {
      if (!taskId) throw new Error('Task ID is required');
      const response = await deleteComment(taskId, commentId);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to delete comment');
      }
    },
    meta: {
      invalidateQueries: [['task', taskId]],
    },
  });
};

export const useAddChecklistItem = (taskId?: string) => {
  return useApiMutation<void, Error, AddChecklistItemRequest>({
    mutationFn: async (payload) => {
      if (!taskId) throw new Error('Task ID is required');
      const response = await addChecklistItem(taskId, payload);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to add checklist item');
      }
    },
    meta: {
      invalidateQueries: [['task', taskId]],
    },
  });
};

export const useToggleChecklistItem = (taskId?: string) => {
  return useApiMutation<void, Error, string>({
    mutationFn: async (itemId) => {
      if (!taskId) throw new Error('Task ID is required');
      const response = await toggleChecklistItem(taskId, itemId);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to toggle checklist item');
      }
    },
    meta: {
      invalidateQueries: [['task', taskId]],
    },
  });
};

export const useAddReminder = (taskId?: string) => {
  return useApiMutation<void, Error, AddReminderRequest>({
    mutationFn: async (payload) => {
      if (!taskId) throw new Error('Task ID is required');
      const response = await addReminder(taskId, payload);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to add reminder');
      }
    },
    meta: {
      invalidateQueries: [['task', taskId]],
    },
  });
};

export const useDeleteReminder = (taskId?: string) => {
  return useApiMutation<void, Error, void>({
    mutationFn: async () => {
      if (!taskId) throw new Error('Task ID is required');
      const response = await deleteReminder(taskId);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to delete reminder');
      }
    },
    meta: {
      invalidateQueries: [['task', taskId]],
    },
  });
};

export const useAddTaskAttachment = (taskId?: string) => {
  return useApiMutation<TaskAttachment, Error, AddAttachmentRequest>({
    mutationFn: async (payload) => {
      if (!taskId) throw new Error('Task ID is required');
      const response = await addTaskAttachment(taskId, payload);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to add attachment');
      }
      return response.value;
    },
    meta: {
      invalidateQueries: [['task', taskId], ['task-attachments', taskId]],
    },
  });
};

export const useDuplicateTask = () => {
  return useApiMutation<Task, Error, string>({
    mutationFn: async (taskId) => {
      const response = await duplicateTask(taskId);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to duplicate task');
      }
      return response.value;
    },
    meta: {
      invalidateQueries: [['tasks']],
    },
  });
};

export const useDeleteTask = () => {
  return useApiMutation<void, Error, string>({
    mutationFn: async (taskId) => {
      const response = await deleteTask(taskId);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to delete task');
      }
    },
    meta: {
      invalidateQueries: [['tasks']],
    },
  });
};
