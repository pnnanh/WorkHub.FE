/**
 * Base API Client
 * Generic API client for making HTTP requests
 */

import { request } from './axios.config';
import type { ApiResponse, PaginatedResponse } from '../types/api.types';
import type { QueryParams } from '../types/common.types';

/**
 * Base API Client Class
 */
export class ApiClient {
  /**
   * GET request
   */
  protected async get<T>(url: string, params?: Record<string, unknown>): Promise<ApiResponse<T>> {
    return request<T>({ url, method: 'GET', params });
  }

  /**
   * POST request
   */
  protected async post<T>(url: string, data?: unknown): Promise<ApiResponse<T>> {
    return request<T>({ url, method: 'POST', data });
  }

  /**
   * PUT request
   */
  protected async put<T>(url: string, data?: unknown): Promise<ApiResponse<T>> {
    return request<T>({ url, method: 'PUT', data });
  }

  /**
   * PATCH request
   */
  protected async patch<T>(url: string, data?: unknown): Promise<ApiResponse<T>> {
    return request<T>({ url, method: 'PATCH', data });
  }

  /**
   * DELETE request
   */
  protected async delete<T>(url: string): Promise<ApiResponse<T>> {
    return request<T>({ url, method: 'DELETE' });
  }

  /**
   * GET paginated request
   */
  protected async getPaginated<T>(
    url: string,
    params?: QueryParams
  ): Promise<ApiResponse<PaginatedResponse<T>>> {
    return request<PaginatedResponse<T>>({ url, method: 'GET', params });
  }
}

export default ApiClient;
