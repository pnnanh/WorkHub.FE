/**
 * MSW Response Helpers
 * Helper functions to create properly typed mock API responses
 */

import type { ApiResponse, PaginatedResponse, ApiError } from '@/core/types/api.types';

/**
 * Create a successful API response
 */
export function createSuccessResponse<T>(value: T): ApiResponse<T> {
  return {
    value,
    isSuccess: true,
    isFailure: false,
    error: null,
  };
}

/**
 * Create a failed API response
 */
export function createErrorResponse<T = never>(
  message: string,
  statusCode: number = 400,
  type: string = 'ERROR'
): ApiResponse<T> {
  const error: ApiError = {
    type,
    message,
    statusCode,
  };

  return {
    value: null,
    isSuccess: false,
    isFailure: true,
    error,
  };
}

/**
 * Create a paginated response
 */
export function createPaginatedResponse<T>(
  items: T[],
  page: number = 1,
  pageSize: number = 10,
  totalCount?: number
): ApiResponse<PaginatedResponse<T>> {
  const total = totalCount ?? items.length;
  const totalPages = Math.ceil(total / pageSize);

  return createSuccessResponse<PaginatedResponse<T>>({
    items,
    pageNumber: page,
    pageSize,
    totalCount: total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  });
}
