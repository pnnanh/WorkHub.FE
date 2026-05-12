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
  reminderAt?: string;
  completedAt?: string;
  // Joined fields
  creatorName?: string;
  assigneeName?: string;
  teamName?: string;
}

export interface TaskDetails extends Task {
  comments?: TaskComment[];
  checklistItems?: TaskChecklistItem[];
  attachments?: TaskAttachment[];
  labels?: TaskLabel[];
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
  completedAt?: string;
  completedBy?: string;
  order: number;
  createdAt: string;
}

export interface TaskAttachment {
  id: string;
  taskId: string;
  fileId: string;
  fileName: string;
  fileSize: number;
  contentType: string;
  uploadedById: string;
  uploadedAt: string;
}

export interface TaskLabel {
  id: string;
  taskId: string;
  name: string;
  color?: string;
}

export interface TaskStatistics {
  totalTasks: number;
  todoCount: number;
  inProgressCount: number;
  inReviewCount: number;
  doneCount: number;
  cancelledCount: number;
  overdueCount: number;
  dueTodayCount: number;
  dueThisWeekCount: number;
}

export interface TaskHistoryEntry {
  id: string;
  taskId: string;
  userId: string;
  userName?: string;
  action: string;
  oldValue?: string;
  newValue?: string;
  timestamp: string;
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
  title?: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: string;
}

export interface AssignTaskRequest {
  assigneeId: string;
}

export interface ChangeStatusRequest {
  newStatus: TaskStatus;
}

export interface AddCommentRequest {
  content: string;
  mentions?: string[];
}

export interface UpdateCommentRequest {
  content: string;
}

export interface AddChecklistItemRequest {
  description: string;
}

export interface ReorderChecklistItemRequest {
  itemId: string;
  order: number;
}

export interface ReorderChecklistRequest {
  items: ReorderChecklistItemRequest[];
}

export interface AddReminderRequest {
  reminderAt: string;
}

export interface AddAttachmentRequest {
  fileId: string;
}

export interface AddTaskLabelRequest {
  name: string;
  color?: string;
}

export interface BulkUpdateTaskStatusRequest {
  taskIds: string[];
  newStatus: TaskStatus;
}

export interface BulkAssignTasksRequest {
  taskIds: string[];
  assigneeId: string;
}

export interface BulkCancelTasksRequest {
  taskIds: string[];
  reason?: string;
}

export interface BulkDeleteTasksRequest {
  taskIds: string[];
}

export interface AddTaskBlockerRequest {
  blockerTaskId: string;
}

export interface TasksQueryParams extends PaginationParams {
  organizationId?: string;
  teamId?: string;
  assigneeId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
  dueDateFrom?: string;
  dueDateTo?: string;
  [key: string]: unknown;
}

export interface TaskSearchParams extends PaginationParams {
  query: string;
  organizationId?: string;
  [key: string]: unknown;
}

export type TaskResponse = ApiResponse<Task>;
export type TaskDetailsResponse = ApiResponse<TaskDetails>;
export type TasksListResponse = ApiResponse<PaginatedResponse<Task>>;
export type TaskCommentsListResponse = ApiResponse<TaskComment[]>;
export type TaskStatisticsResponse = ApiResponse<TaskStatistics>;
export type TaskHistoryResponse = ApiResponse<TaskHistoryEntry[]>;

