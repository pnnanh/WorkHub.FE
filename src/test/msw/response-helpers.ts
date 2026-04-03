/**
 * MSW Response Helpers
 * Helper functions to create properly typed mock API responses
 */

import type { ApiResponse, PaginatedResponse } from '@/core/types/api.types';

type ProblemDetailsResponse = {
  status: number;
  title: string;
  detail: string;
  errorCode: string;
  metadata?: Record<string, unknown>;
  errors?: Record<string, string[]>;
};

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
export function createErrorResponse(
  message: string,
  statusCode: number = 400,
  errorCode: string = 'General.BadRequest',
  details?: Record<string, string[]>,
  metadata?: Record<string, unknown>
): ProblemDetailsResponse {
  const title =
    statusCode === 400
      ? 'Bad Request'
      : statusCode === 401
        ? 'Unauthorized'
        : statusCode === 403
          ? 'Forbidden'
          : statusCode === 404
            ? 'Not Found'
            : statusCode === 409
              ? 'Conflict'
              : 'Error';

  return {
    status: statusCode,
    title,
    detail: message,
    errorCode,
    ...(details ? { errors: details } : {}),
    ...(metadata ? { metadata } : {}),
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
