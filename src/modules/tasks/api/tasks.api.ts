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
} from '../types';

export const createTask = (payload: CreateTaskRequest): Promise<ApiResponse<Task>> =>
  request<Task>({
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

export const changeTaskStatus = (
  id: string,
  payload: ChangeStatusRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.tasks.changeStatus(id),
    method: 'PUT',
    data: payload,
  });

export const addComment = (
  id: string,
  payload: AddCommentRequest
): Promise<ApiResponse<TaskComment>> =>
  request<TaskComment>({
    url: API_ENDPOINTS.tasks.addComment(id),
    method: 'POST',
    data: payload,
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

export const addChecklistItem = (
  id: string,
  payload: AddChecklistItemRequest
): Promise<ApiResponse<void>> =>
  request<void>({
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
