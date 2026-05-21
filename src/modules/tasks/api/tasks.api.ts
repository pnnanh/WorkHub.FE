/**
 * Tasks API wrappers
 */

import { API_ENDPOINTS } from '../../../config/api.config';
import { request } from '../../../core/api/axios.config';
import type { ApiResponse, PaginatedResponse } from '../../../core/types/api.types';
import type {
  Task,
  TaskDetails,
  CreateTaskRequest,
  UpdateTaskRequest,
  AssignTaskRequest,
  ChangeStatusRequest,
  AddCommentRequest,
  UpdateCommentRequest,
  AddChecklistItemRequest,
  TasksQueryParams,
  TaskComment,
  AddReminderRequest,
  TaskSearchParams,
  TaskStatistics,
  TaskHistoryEntry,
  ReorderChecklistRequest,
  TaskLabel,
  AddTaskLabelRequest,
  BulkUpdateTaskStatusRequest,
  BulkAssignTasksRequest,
  BulkCancelTasksRequest,
  BulkDeleteTasksRequest,
  AddTaskBlockerRequest,
  TaskAttachment,
  AddAttachmentRequest,
} from '../types';

export const createTask = (payload: CreateTaskRequest): Promise<ApiResponse<{ id: string }>> =>
  request<{ id: string }>({
    url: API_ENDPOINTS.tasks.create,
    method: 'POST',
    data: payload,
  });

export const updateTask = (
  id: string,
  payload: UpdateTaskRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.update(id),
    method: 'PUT',
    data: payload,
  });

export const getTask = (id: string): Promise<ApiResponse<TaskDetails>> =>
  request<TaskDetails>({
    url: API_ENDPOINTS.tasks.get(id),
    method: 'GET',
  });

export const listTasks = (
  params?: TasksQueryParams
): Promise<ApiResponse<PaginatedResponse<Task>>> =>
  request<PaginatedResponse<Task>>({
    url: API_ENDPOINTS.tasks.list,
    method: 'GET',
    params,
  });

export const assignTask = (
  id: string,
  payload: AssignTaskRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.assign(id),
    method: 'PUT',
    data: payload,
  });

// Unassign task
export const unassignTask = (id: string): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.unassign(id),
    method: 'PUT',
  });

export const changeTaskStatus = (
  id: string,
  payload: ChangeStatusRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.changeStatus(id),
    method: 'PUT',
    data: payload,
  });

// Complete task (shortcut for status = Done)
export const completeTask = (id: string): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.complete(id),
    method: 'POST',
  });

// Comments
export const addComment = (
  id: string,
  payload: AddCommentRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.addComment(id),
    method: 'POST',
    data: payload,
  });

export const getComments = (id: string): Promise<ApiResponse<PaginatedResponse<TaskComment>>> =>
  request<PaginatedResponse<TaskComment>>({
    url: API_ENDPOINTS.tasks.getComments(id),
    method: 'GET',
  });

export const updateComment = (
  taskId: string,
  commentId: string,
  payload: UpdateCommentRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.updateComment(taskId, commentId),
    method: 'PUT',
    data: payload,
  });

export const deleteComment = (
  taskId: string,
  commentId: string
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.deleteComment(taskId, commentId),
    method: 'DELETE',
  });

// Checklist
export const addChecklistItem = (
  id: string,
  payload: AddChecklistItemRequest
): Promise<ApiResponse<{ itemId: string }>> =>
  request<{ itemId: string }>({
    url: API_ENDPOINTS.tasks.addChecklist(id),
    method: 'POST',
    data: payload,
  });

export const toggleChecklistItem = (
  taskId: string,
  itemId: string
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.toggleChecklistItem(taskId, itemId),
    method: 'PUT',
  });

export const deleteChecklistItem = (
  taskId: string,
  itemId: string
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.deleteChecklistItem(taskId, itemId),
    method: 'DELETE',
  });

export const reorderChecklistItems = (
  taskId: string,
  payload: ReorderChecklistRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.reorderChecklist(taskId),
    method: 'PUT',
    data: { orderedItemIds: payload.items.map((i) => i.itemId) },
  });

// Labels
export const getTaskLabels = (taskId: string): Promise<ApiResponse<TaskLabel[]>> =>
  request<TaskLabel[]>({
    url: API_ENDPOINTS.tasks.getLabels(taskId),
    method: 'GET',
  });

export const addTaskLabel = (
  taskId: string,
  payload: AddTaskLabelRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.addLabel(taskId),
    method: 'POST',
    data: payload,
  });

export const removeTaskLabel = (
  taskId: string,
  labelId: string
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.removeLabel(taskId, labelId),
    method: 'DELETE',
  });

// Reminders
export const addReminder = (
  id: string,
  payload: AddReminderRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.addReminder(id),
    method: 'POST',
    data: payload,
  });

export const deleteReminder = (id: string): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.deleteReminder(id),
    method: 'DELETE',
  });

// Search tasks
export const searchTasks = (
  params: TaskSearchParams
): Promise<ApiResponse<PaginatedResponse<Task>>> =>
  request<PaginatedResponse<Task>>({
    url: API_ENDPOINTS.tasks.search,
    method: 'GET',
    params,
  });

// Get overdue tasks
export const getOverdueTasks = (organizationId: string): Promise<ApiResponse<Task[]>> =>
  request<Task[]>({
    url: API_ENDPOINTS.tasks.overdue,
    method: 'GET',
    params: { organizationId },
  });

// Get task statistics
export const getTaskStatistics = (
  organizationId: string,
  teamId?: string
): Promise<ApiResponse<TaskStatistics>> =>
  request<TaskStatistics>({
    url: API_ENDPOINTS.tasks.statistics,
    method: 'GET',
    params: { organizationId, teamId },
  });

// Get task history
export const getTaskHistory = (id: string): Promise<ApiResponse<TaskHistoryEntry[]>> =>
  request<TaskHistoryEntry[]>({
    url: API_ENDPOINTS.tasks.history(id),
    method: 'GET',
  });

// Duplicate task
export const duplicateTask = (id: string): Promise<ApiResponse<{ id: string }>> =>
  request<{ id: string }>({
    url: API_ENDPOINTS.tasks.duplicate(id),
    method: 'POST',
  });

export const reopenTask = (id: string): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.reopen(id),
    method: 'POST',
  });

// Bulk operations
export const bulkUpdateTaskStatus = (
  payload: BulkUpdateTaskStatusRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.bulkUpdateStatus,
    method: 'PUT',
    data: payload,
  });

export const bulkAssignTasks = (
  payload: BulkAssignTasksRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.bulkAssign,
    method: 'PUT',
    data: payload,
  });

export const bulkCancelTasks = (
  payload: BulkCancelTasksRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.bulkCancel,
    method: 'POST',
    data: payload,
  });

// TODO: [UNCONFIRMED] No BE endpoint is documented for bulk-delete tasks (POST /api/v1/tasks/bulk-delete).
// Confirm with the backend team before wiring this to UI features.
export const bulkDeleteTasks = (
  payload: BulkDeleteTasksRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.bulkDelete,
    method: 'POST',
    data: payload,
  });

// TODO: [UNCONFIRMED] No BE endpoint is documented for adding a task blocker
// (POST /api/v1/tasks/:id/blockers). Confirm with the backend team before use.
export const addTaskBlocker = (
  taskId: string,
  payload: AddTaskBlockerRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.blockers(taskId),
    method: 'POST',
    data: payload,
  });

// TODO: [UNCONFIRMED] No BE endpoint is documented for removing a task blocker
// (DELETE /api/v1/tasks/:id/blockers/:blockerTaskId). Confirm with the backend team before use.
export const removeTaskBlocker = (
  taskId: string,
  blockerTaskId: string
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.blocker(taskId, blockerTaskId),
    method: 'DELETE',
  });

// Attachments
export const getTaskAttachments = (id: string): Promise<ApiResponse<TaskAttachment[]>> =>
  request<TaskAttachment[]>({
    url: API_ENDPOINTS.tasks.getAttachments(id),
    method: 'GET',
  });

export const addTaskAttachment = (
  id: string,
  payload: AddAttachmentRequest
): Promise<ApiResponse<TaskAttachment>> =>
  request<TaskAttachment>({
    url: API_ENDPOINTS.tasks.addAttachment(id),
    method: 'POST',
    data: payload,
  });

// Get current user's assigned tasks
export const getMyTasks = (
  params?: TasksQueryParams
): Promise<ApiResponse<PaginatedResponse<Task>>> =>
  request<PaginatedResponse<Task>>({
    url: API_ENDPOINTS.tasks.my,
    method: 'GET',
    params,
  });

/**
 * NOTE: The BE DELETE /tasks/{id} endpoint cancels the task (sets status to Cancelled).
 * It does NOT permanently delete it. Use `changeTaskStatus` with `Cancelled` for clarity
 * in new UI flows. This function is kept for backward compatibility.
 */
export const cancelTask = (id: string): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.delete(id),
    method: 'DELETE',
  });

/** @deprecated Use `cancelTask` — the BE endpoint cancels (not deletes) the task. */
export const deleteTask = cancelTask;

