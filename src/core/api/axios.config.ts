/**
 * Axios Configuration
 * Centralized Axios instance with interceptors
 */

import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { API_CONFIG } from '../../config/api.config';
import { APP_CONFIG } from '../../config/app.config';
import { storage } from '../utils/storage.utils';
import { toApiError } from '../utils/error.utils';
import type { ApiResponse } from '../types/api.types';

/**
 * Create Axios instance
 */
const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request interceptor - Add auth token to requests
 */
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Get access token from storage
    const token = storage.local.get<string>(APP_CONFIG.TOKEN_STORAGE_KEY);

    // Add authorization header if token exists
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

/**
 * Response interceptor - Handle errors and token refresh
 */
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Handle 401 Unauthorized - Token expired
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Get refresh token
        const refreshToken = storage.local.get<string>(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY);

        if (!refreshToken) {
          // No refresh token, redirect to login
          throw new Error('No refresh token available');
        }

        // Call refresh token endpoint
        const response = await axios.post<ApiResponse<{
          accessToken: string;
          refreshToken: string;
        }>>(
          `${API_CONFIG.BASE_URL}/api/v1/auth/refresh`,
          { refreshToken }
        );

        if (response.data.isSuccess && response.data.value) {
          const { accessToken, refreshToken: newRefreshToken } = response.data.value;

          // Save new tokens
          storage.local.set(APP_CONFIG.TOKEN_STORAGE_KEY, accessToken);
          storage.local.set(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY, newRefreshToken);

          // Retry original request with new token
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          }

          return axiosInstance(originalRequest);
        }
      } catch (refreshError) {
        // Refresh token failed, clear storage and redirect to login
        storage.local.remove(APP_CONFIG.TOKEN_STORAGE_KEY);
        storage.local.remove(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY);
        storage.local.remove(APP_CONFIG.USER_STORAGE_KEY);

        // Redirect to login page
        window.location.href = '/login';

        return Promise.reject(refreshError);
      }
    }

    // Handle other errors
    return Promise.reject(error);
  }
);

/**
 * Generic request wrapper with error handling
 */
export const request = async <T>(config: {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  data?: unknown;
  params?: Record<string, unknown>;
  headers?: Record<string, string>;
}): Promise<ApiResponse<T>> => {
  try {
    const response = await axiosInstance.request<ApiResponse<T>>({
      url: config.url,
      method: config.method || 'GET',
      data: config.data,
      params: config.params,
      headers: config.headers,
    });

    return response.data;
  } catch (error) {
    const apiError = toApiError(error);
    return {
      value: null,
      isSuccess: false,
      isFailure: true,
      error: apiError,
    };
  }
};

export default axiosInstance;
