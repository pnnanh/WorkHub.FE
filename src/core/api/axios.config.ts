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

const isDev = import.meta.env.DEV;

/**
 * Request deduplication cache
 */
const pendingRequests = new Map<string, Promise<AxiosResponse>>();

/**
 * Generate cache key for request deduplication
 */
function getRequestKey(config: InternalAxiosRequestConfig): string {
  return `${config.method}:${config.url}:${JSON.stringify(config.params)}`;
}

/**
 * Create Axios instance
 */
const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
  decompress: true,
});

/**
 * Track API connection status — updated lazily on first successful/failed request
 */
let isApiConnected = false;

const checkApiConnection = async () => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const response = await axios.get(`${API_CONFIG.BASE_URL}/health/live`, {
      signal: controller.signal,
      timeout: 10000,
    }).catch(() => null);

    clearTimeout(timeoutId);

    isApiConnected = response !== null && response.status >= 200 && response.status < 300;
  } catch {
    isApiConnected = false;
  }

  return isApiConnected;
};

/**
 * Request interceptor - Add auth token and handle deduplication
 */
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (isDev) {
      console.log('%c→ API Request', 'color: #3b82f6; font-weight: bold', {
        url: config.url,
        method: config.method,
      });
    }

    // Get access token from storage
    const token = storage.local.get<string>(APP_CONFIG.TOKEN_STORAGE_KEY);

    // Add authorization header if token exists
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Request deduplication for GET requests
    if (config.method?.toUpperCase() === 'GET') {
      const requestKey = getRequestKey(config);
      const pendingRequest = pendingRequests.get(requestKey);

      if (pendingRequest) {
        return Promise.reject({
          config,
          message: 'Duplicate request',
          __DUPLICATE__: true,
          pendingRequest,
        });
      }
    }

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

/**
 * Response interceptor - Clean up pending requests and track connection
 * NOTE: Response wrapping to ApiResponse format is done in the `request()` function,
 * NOT here. The interceptor handles raw axios responses only.
 */
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    if (isDev) {
      console.log('%c← API Response', 'color: #10b981; font-weight: bold', {
        url: response.config.url,
        status: response.status,
      });
    }

    // Mark API as connected on successful response
    if (!isApiConnected) {
      isApiConnected = true;
    }

    // Clean up pending request cache for GET requests
    if (response.config.method?.toUpperCase() === 'GET') {
      const requestKey = getRequestKey(response.config);
      pendingRequests.delete(requestKey);
    }

    return response;
  },
  async (error: AxiosError & { __DUPLICATE__?: boolean; pendingRequest?: Promise<AxiosResponse> }) => {
    if (isDev) {
      console.error('%c✖ API Error', 'color: #ef4444; font-weight: bold', {
        url: error.config?.url,
        status: error.response?.status,
        message: error.message,
      });
    }

    // Mark API as disconnected on network errors
    if (!error.response && error.code === 'ERR_NETWORK') {
      isApiConnected = false;
    }

    // Handle duplicate request
    if (error.__DUPLICATE__ && error.pendingRequest) {
      return error.pendingRequest;
    }

    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean; _retryCount?: number };

    // Clean up pending request cache on error
    if (originalRequest?.method?.toUpperCase() === 'GET') {
      const requestKey = getRequestKey(originalRequest);
      pendingRequests.delete(requestKey);
    }

    // Handle network errors with retry
    if (!error.response && error.code === 'ERR_NETWORK' && originalRequest) {
      originalRequest._retryCount = originalRequest._retryCount || 0;

      if (originalRequest._retryCount < 3) {
        originalRequest._retryCount++;
        const delay = Math.pow(2, originalRequest._retryCount) * 1000;

        if (isDev) {
          console.log(`Network error, retrying in ${delay}ms (attempt ${originalRequest._retryCount}/3)...`);
        }

        await new Promise(resolve => setTimeout(resolve, delay));
        return axiosInstance(originalRequest);
      }
    }

    // Handle 401 Unauthorized - Token expired
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = storage.local.get<string>(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY);

        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        // Call refresh endpoint — BE returns raw { accessToken, refreshToken } object
        const response = await axios.post(
          `${API_CONFIG.BASE_URL}/api/v1/auth/refresh`,
          { refreshToken }
        );

        const data = response.data as { accessToken?: string; refreshToken?: string };

        if (data?.accessToken && data?.refreshToken) {
          // Save new tokens
          storage.local.set(APP_CONFIG.TOKEN_STORAGE_KEY, data.accessToken);
          storage.local.set(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY, data.refreshToken);

          // Retry original request with new token
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
          }

          return axiosInstance(originalRequest);
        }

        throw new Error('Invalid refresh response');
      } catch {
        // Refresh failed — clear storage, let auth context handle redirect
        storage.local.remove(APP_CONFIG.TOKEN_STORAGE_KEY);
        storage.local.remove(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY);
        storage.local.remove(APP_CONFIG.USER_STORAGE_KEY);

        // Use event to notify auth context instead of hard redirect
        window.dispatchEvent(new CustomEvent('auth:session-expired'));

        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

/**
 * Generic request wrapper — normalizes all BE responses into ApiResponse<T>.
 * BE returns raw objects; this function wraps them uniformly so all consumers
 * can rely on { isSuccess, value, error } regardless of backend format.
 */
export const request = async <T>(config: {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  data?: unknown;
  params?: Record<string, unknown>;
  headers?: Record<string, string>;
  responseType?: 'arraybuffer' | 'blob' | 'document' | 'json' | 'text' | 'stream';
}): Promise<ApiResponse<T>> => {
  try {
    const response = await axiosInstance.request<unknown>({
      url: config.url,
      method: config.method || 'GET',
      data: config.data,
      params: config.params,
      headers: config.headers,
      responseType: config.responseType,
    });

    // For non-json response types (blob, arraybuffer, etc.)
    if (config.responseType && config.responseType !== 'json') {
      return {
        value: response.data as T,
        isSuccess: true,
        isFailure: false,
        error: null,
      };
    }

    // Handle 204 No Content or empty body (e.g. DELETE, PUT with no return)
    if (response.status === 204 || response.data === '' || response.data === null || response.data === undefined) {
      return {
        value: null as unknown as T,
        isSuccess: true,
        isFailure: false,
        error: null,
      };
    }

    // If BE already returns ApiResponse structure, pass through
    const data = response.data as Record<string, unknown>;
    if (data && 'isSuccess' in data && 'value' in data) {
      return data as unknown as ApiResponse<T>;
    }

    // Otherwise wrap raw BE response into ApiResponse
    return {
      value: response.data as T,
      isSuccess: true,
      isFailure: false,
      error: null,
    };
  } catch (error) {
    const apiError = toApiError(error);
    return {
      value: null as unknown as T,
      isSuccess: false,
      isFailure: true,
      error: apiError,
    };
  }
};


// Export for manual API connection checking
export { checkApiConnection };

// Dev tools
if (isDev) {
  const devWindow = window as typeof window & {
    checkApiConnection?: typeof checkApiConnection;
    apiConfig?: typeof API_CONFIG;
  };

  devWindow.checkApiConnection = checkApiConnection;
  devWindow.apiConfig = API_CONFIG;
}

export default axiosInstance;
