/**
 * Common TypeScript types used across the application
 */

/**
 * Generic API response wrapper
 */
export interface ApiResponse<T = unknown> {
  value: T | null;
  isSuccess: boolean;
  isFailure: boolean;
  error: ApiError | null;
}

/**
 * API Error structure
 */
export interface ApiError {
  code?: string;
  type: string;
  title?: string;
  message: string;
  statusCode: number;
  details?: Record<string, string[]>;
  metadata?: Record<string, unknown>;
  traceId?: string;
  timestamp?: string;
}

/**
 * Paginated response
 */
export interface PaginatedResponse<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

/**
 * Pagination parameters
 */
export interface PaginationParams {
  pageNumber?: number;
  pageSize?: number;
}

/**
 * Sort parameters
 */
export interface SortParams {
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Filter parameters
 */
export interface FilterParams {
  search?: string;
  [key: string]: unknown;
}

/**
 * Query parameters combining pagination, sort, and filter
 */
export interface QueryParams extends PaginationParams, SortParams, FilterParams {}

/**
 * Generic ID type
 */
export type EntityId = string;

/**
 * Timestamp fields
 */
export interface Timestamps {
  createdAt: string;
  updatedAt?: string;
}

/**
 * Entity with timestamps
 */
export interface BaseEntity extends Timestamps {
  id: EntityId;
}

/**
 * Loading state
 */
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

/**
 * Generic async state
 */
export interface AsyncState<T = unknown> {
  data: T | null;
  loading: boolean;
  error: ApiError | null;
}

/**
 * Form field error
 */
export interface FieldError {
  field: string;
  message: string;
}

/**
 * Common status enum
 */
export enum Status {
  Active = 'Active',
  Inactive = 'Inactive',
  Pending = 'Pending',
  Deleted = 'Deleted',
}

/**
 * Common priority enum
 */
export enum Priority {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
  Critical = 'Critical',
}
