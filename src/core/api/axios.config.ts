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
import { useUserStore } from '../../store/userStore';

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
 * Shared refresh-token promise.
 * When multiple concurrent requests fail with 401, only ONE refresh call is made.
 * All other requestors await this same promise and receive the new token.
 */
let _refreshPromise: Promise<string> | null = null;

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

    // Attach the active organization context required by the backend middleware.
    const orgId = useUserStore.getState().activeOrganizationId;
    if (orgId && config.headers) {
      config.headers['X-Organization-Id'] = orgId;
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

    // Handle network errors with exponential-backoff retry (max 3 attempts).
    // Only retry safe/idempotent GET requests to avoid duplicate mutations.
    const method = originalRequest?.method?.toUpperCase();
    if (!error.response && error.code === 'ERR_NETWORK' && originalRequest && method === 'GET') {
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

    // Handle 401 Unauthorized — share a single refresh call across all concurrent 401s.
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = storage.local.get<string>(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY);

        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        // If no refresh is in flight, start one. All concurrent 401s share this promise.
        if (!_refreshPromise) {
          _refreshPromise = axios
            .post(`${API_CONFIG.BASE_URL}/api/v1/auth/refresh`, { refreshToken })
            .then((res) => {
              const data = res.data as { accessToken?: string; refreshToken?: string };
              if (!data?.accessToken || !data?.refreshToken) {
                throw new Error('Invalid refresh response');
              }
              tokenStore.setAccessToken(data.accessToken);
              storage.local.set(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY, data.refreshToken);
              return data.accessToken;
            })
            .finally(() => {
              _refreshPromise = null;
            });
        }

        const newAccessToken = await _refreshPromise;

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        }

        return axiosInstance(originalRequest);
      } catch {
        // Refresh failed — wipe all auth state and notify the app
        _refreshPromise = null;
        tokenStore.clear();
        storage.local.remove(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY);
        storage.local.remove(APP_CONFIG.USER_STORAGE_KEY);

        window.dispatchEvent(new CustomEvent('auth:session-expired'));

        return Promise.reject(error);
      }
    }

    // Handle 403 from OrganizationContextMiddleware — stale or invalid activeOrganizationId.
    // Clear the stored org so the next request won't keep hitting the same wall.
    if (error.response?.status === 403) {
      const problemDetails = error.response.data as { title?: string } | undefined;
      const title = problemDetails?.title ?? '';
      if (title === 'Organization Access Denied') {
        const { setActiveOrganizationId } = useUserStore.getState();
        setActiveOrganizationId(null);
        window.dispatchEvent(new CustomEvent('auth:org-access-denied'));
      }
    }

    // Handle 400 "Missing Organization Context" — occurs when no active org is set.
    // Dispatch an event so the app shell can prompt the user to select an org.
    if (error.response?.status === 400) {
      const problemDetails = error.response.data as { title?: string } | undefined;
      const title = problemDetails?.title ?? '';
      if (title === 'Missing Organization Context') {
        window.dispatchEvent(new CustomEvent('auth:org-missing-context'));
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
  signal?: AbortSignal;
  onUploadProgress?: (progressEvent: { loaded: number; total?: number }) => void;
}): Promise<ApiResponse<T>> => {
  // Deduplication: only deduplicate GETs without an abort signal.
  // Requests with a signal have component-scoped lifecycles and must not share a promise.
  const isGet = !config.method || config.method === 'GET';
  if (isGet && !config.signal) {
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
  signal?: AbortSignal;
  onUploadProgress?: (progressEvent: { loaded: number; total?: number }) => void;
}): Promise<ApiResponse<T>> {
  try {
    const response = await axiosInstance.request<unknown>({
      url: config.url,
      method: config.method || 'GET',
      data: config.data,
      params: config.params,
      headers: config.headers,
      responseType: config.responseType,
      signal: config.signal,
      onUploadProgress: config.onUploadProgress,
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
