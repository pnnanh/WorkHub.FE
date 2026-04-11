/**
 * Axios Configuration
 * Centralized Axios instance with interceptors
 */

import axios from 'axios';
import type { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { API_CONFIG } from '../../config/api.config';
import { APP_CONFIG } from '../../config/app.config';
import { storage } from '../utils/storage.utils';
import { tokenStore } from '../auth/token.store';
import { toApiError } from '../utils/error.utils';
import type { ApiResponse } from '../types/api.types';

const isDev = import.meta.env.DEV;

/**
 * In-flight GET request deduplication — keyed at the request() wrapper level.
 * Maps a stable key → the in-flight Promise so concurrent identical GETs share
 * a single network call instead of creating a race.
 */
const inFlightRequests = new Map<string, Promise<ApiResponse<unknown>>>();

function getRequestKey(url: string, params?: Record<string, unknown>): string {
  return `GET:${url}:${JSON.stringify(params ?? null)}`;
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
 * Request interceptor - Attach the in-memory access token to every request.
 */
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (isDev) {
      console.log('%c→ API Request', 'color: #3b82f6; font-weight: bold', {
        url: config.url,
        method: config.method,
      });
    }

    // Read access token from memory (never from localStorage).
    const token = tokenStore.getAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(error)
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

    if (!isApiConnected) {
      isApiConnected = true;
    }

    return response;
  },
  async (error: AxiosError) => {
    if (isDev) {
      console.error('%c✖ API Error', 'color: #ef4444; font-weight: bold', {
        url: error.config?.url,
        status: error.response?.status,
        message: error.message,
      });
    }

    if (!error.response && error.code === 'ERR_NETWORK') {
      isApiConnected = false;
    }

    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean; _retryCount?: number };

    // Handle network errors with exponential-backoff retry (max 3 attempts)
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

    // Handle 401 Unauthorized — attempt token refresh once.
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = storage.local.get<string>(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY);

        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        // Call refresh endpoint directly (bypass axiosInstance to avoid interceptor loops)
        const response = await axios.post(
          `${API_CONFIG.BASE_URL}/api/v1/auth/refresh`,
          { refreshToken }
        );

        const data = response.data as { accessToken?: string; refreshToken?: string };

        if (data?.accessToken && data?.refreshToken) {
          // Store new access token in memory; persist new refresh token
          tokenStore.setAccessToken(data.accessToken);
          storage.local.set(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY, data.refreshToken);

          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
          }

          return axiosInstance(originalRequest);
        }

        throw new Error('Invalid refresh response');
      } catch {
        // Refresh failed — wipe all auth state and notify the app
        tokenStore.clear();
        storage.local.remove(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY);
        storage.local.remove(APP_CONFIG.USER_STORAGE_KEY);

        window.dispatchEvent(new CustomEvent('auth:session-expired'));

        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

/**
 * Executes an HTTP request and normalises the response into ApiResponse<T>.
 *
 * Concurrent identical GET calls share a single in-flight network request
 * (deduplication). React Query's own key-based deduplication already prevents
 * most duplicates; this layer protects calls made outside query hooks.
 */
export const request = async <T>(config: {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  data?: unknown;
  params?: Record<string, unknown>;
  headers?: Record<string, string>;
  responseType?: 'arraybuffer' | 'blob' | 'document' | 'json' | 'text' | 'stream';
}): Promise<ApiResponse<T>> => {
  // Deduplication: if an identical GET is already in flight, reuse its promise.
  const isGet = !config.method || config.method === 'GET';
  if (isGet) {
    const key = getRequestKey(config.url, config.params);
    const existing = inFlightRequests.get(key);
    if (existing) {
      return existing as Promise<ApiResponse<T>>;
    }

    const promise = executeRequest<T>(config);
    inFlightRequests.set(key, promise as Promise<ApiResponse<unknown>>);
    promise.finally(() => inFlightRequests.delete(key));
    return promise;
  }

  return executeRequest<T>(config);
};

async function executeRequest<T>(config: {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  data?: unknown;
  params?: Record<string, unknown>;
  headers?: Record<string, string>;
  responseType?: 'arraybuffer' | 'blob' | 'document' | 'json' | 'text' | 'stream';
}): Promise<ApiResponse<T>> {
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
}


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
