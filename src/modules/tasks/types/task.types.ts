/**
 * Tasks module types
 */

import type { ApiResponse, PaginatedResponse } from '../../../core/types/api.types';
import type { BaseEntity, PaginationParams } from '../../../core/types/common.types';

export enum TaskStatus {
  ToDo = 'ToDo',
  InProgress = 'InProgress',
  InReview = 'InReview',
  Done = 'Done',
  Cancelled = 'Cancelled',
}

export enum TaskPriority {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
  Urgent = 'Urgent',
}

export interface Task extends BaseEntity {
  organizationId: string;
  teamId?: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  creatorId: string;
  assigneeId?: string;
  dueDate?: string;
  completedAt?: string;
  // Joined fields
  creatorName?: string;
  assigneeName?: string;
  teamName?: string;
}

export interface TaskDetails extends Task {
  comments?: TaskComment[];
  checklistItems?: TaskChecklistItem[];
}

export interface TaskComment {
  id: string;
  taskId: string;
  userId: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
  isDeleted: boolean;
  // User details from join
  userFirstName?: string;
  userLastName?: string;
  userEmail?: string;
}

export interface TaskChecklistItem {
  id: string;
  taskId: string;
  description: string;
  isCompleted: boolean;
  createdAt: string;
}

export interface CreateTaskRequest {
  organizationId: string;
  teamId?: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  assigneeId?: string;
  dueDate?: string;
}

export interface UpdateTaskRequest {
  title: string;
  description?: string;
  priority: TaskPriority;
  dueDate?: string;
}

export interface AssignTaskRequest {
  assigneeId: string;
}

export interface ChangeStatusRequest {
  status: TaskStatus;
}

export interface AddCommentRequest {
  content: string;
}

export interface UpdateCommentRequest {
  content: string;
}

export interface AddChecklistItemRequest {
  description: string;
}

export interface AddReminderRequest {
  reminderAt: string;
}

export interface TasksQueryParams extends PaginationParams {
  teamId?: string;
  assigneeId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
  dueDateFrom?: string;
  dueDateTo?: string;
  [key: string]: unknown;
}

export type TaskResponse = ApiResponse<Task>;
export type TaskDetailsResponse = ApiResponse<TaskDetails>;
export type TasksListResponse = ApiResponse<PaginatedResponse<Task>>;
export type TaskCommentsListResponse = ApiResponse<TaskComment[]>;
