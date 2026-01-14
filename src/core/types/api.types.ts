/**
 * API-related TypeScript types
 */

import type { ApiError, ApiResponse, PaginatedResponse } from './common.types';

/**
 * HTTP Methods
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/**
 * Request configuration
 */
export interface RequestConfig {
  method?: HttpMethod;
  headers?: Record<string, string>;
  params?: Record<string, unknown>;
  data?: unknown;
  timeout?: number;
  withCredentials?: boolean;
}

/**
 * API client response
 */
export type ApiClientResponse<T> = Promise<ApiResponse<T>>;

/**
 * Paginated API response
 */
export type PaginatedApiResponse<T> = Promise<ApiResponse<PaginatedResponse<T>>>;

/**
 * Export common types
 */
export type { ApiError, ApiResponse, PaginatedResponse };
