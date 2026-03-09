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
  // Let browser handle decompression automatically
  decompress: true,
});

/**
 * Check API connection status
 */
let isApiConnected = false;
let lastConnectionCheck = 0;

const checkApiConnection = async () => {
  const now = Date.now();
  // Only check every 30 seconds to avoid spam
  if (now - lastConnectionCheck < 30000 && isApiConnected) {
    return isApiConnected;
  }
  
  try {
    // Use a simple endpoint that should respond quickly
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
    
    const response = await axios.get('/health/live', {
      signal: controller.signal,
      timeout: 10000,
    }).catch(() => {
      // If health endpoint doesn't exist, try a different approach
      return axios.get('/api/v1/system/ping', { 
        signal: controller.signal,
        timeout: 10000,
      }).catch(() => null);
    });
    
    clearTimeout(timeoutId);
    
    isApiConnected = response !== null && (response.status >= 200 && response.status < 300);
    lastConnectionCheck = now;
    
    if (isApiConnected) {
      console.log('%c✅ API Connected', 'color: #10b981; font-weight: bold; font-size: 14px', {
        endpoint: `${API_CONFIG.BASE_URL}`,
        status: 'healthy',
        timestamp: new Date().toISOString()
      });
    } else {
      console.warn('%c⚠️ API Connection Issue', 'color: #f59e0b; font-weight: bold; font-size: 14px', {
        endpoint: `${API_CONFIG.BASE_URL}`,
        status: response?.status || 'unknown',
        timestamp: new Date().toISOString()
      });
    }
  } catch (error) {
    isApiConnected = false;
    // Don't spam console on initial load or expected failures
    console.info('%c⚠️ API Not Yet Connected', 'color: #f59e0b; font-weight: bold', {
      endpoint: `${API_CONFIG.BASE_URL}`,
      note: 'Will connect when you make your first request',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
  
  return isApiConnected;
};

// Check connection on module load
checkApiConnection();

/**
 * Request interceptor - Add auth token and handle deduplication
 */
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Log outgoing request for debugging
    console.log('%c→ API Request', 'color: #3b82f6; font-weight: bold', {
      url: config.url,
      method: config.method,
      baseURL: API_CONFIG.BASE_URL,
      fullURL: `${API_CONFIG.BASE_URL}${config.url}`,
    });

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
        // Return existing pending request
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
 * Response interceptor - Handle errors, token refresh, and cache management
 */
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log successful response with raw data
    console.log('%c← API Response (RAW)', 'color: #10b981; font-weight: bold', {
      url: response.config.url,
      status: response.status,
      statusText: response.statusText,
      rawData: response.data,
      dataType: typeof response.data,
      contentType: response.headers['content-type'],
      hasIsSuccess: response.data ? 'isSuccess' in response.data : false,
      hasIsFailure: response.data ? 'isFailure' in response.data : false,
    });
    
    // Check for empty response body
    if (response.status === 200 && (response.data === '' || response.data === null || response.data === undefined)) {
      console.error('%c❌ Empty Response Body', 'color: #ef4444; font-weight: bold; font-size: 14px', {
        url: response.config.url,
        status: response.status,
        contentType: response.headers['content-type'],
        suggestion: 'Backend returned 200 but empty body. Check backend controller return statement.',
      });
      
      // Return error response for empty body
      response.data = {
        value: null,
        isSuccess: false,
        isFailure: true,
        error: {
          code: 'EMPTY_RESPONSE',
          message: 'Backend returned empty response. Please check backend API.',
          statusCode: response.status,
        },
      };
      return response;
    }
    
    // Mark API as connected on successful response
    if (!isApiConnected) {
      isApiConnected = true;
      console.log('%c✅ API Connected Successfully', 'color: #10b981; font-weight: bold; font-size: 14px');
    }

    // Clean up pending request cache for successful GET requests
    if (response.config.method?.toUpperCase() === 'GET') {
      const requestKey = getRequestKey(response.config);
      pendingRequests.delete(requestKey);
    }

    // Auto-wrap response if it's not already in ApiResponse format
    const hasApiResponseStructure = response.data && ('isSuccess' in response.data || 'isFailure' in response.data);
    
    if (!hasApiResponseStructure) {
      console.log('%c🔄 Wrapping response in ApiResponse format', 'color: #f59e0b; font-weight: bold', {
        originalData: response.data,
      });
      
      response.data = {
        value: response.data,
        isSuccess: true,
        isFailure: false,
        error: null,
      };
    }

    console.log('%c← API Response (FINAL)', 'color: #10b981; font-weight: bold', {
      url: response.config.url,
      finalData: response.data,
    });

    return response;
  },
  async (error: AxiosError & { __DUPLICATE__?: boolean; pendingRequest?: Promise<AxiosResponse> }) => {
    // Log error details for debugging
    console.error('%c✖ API Error', 'color: #ef4444; font-weight: bold; font-size: 14px', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message,
      code: error.code,
    });
    
    // Mark API as potentially disconnected on network errors
    if (!error.response && error.code === 'ERR_NETWORK') {
      isApiConnected = false;
      console.error('%c❌ Network Error - API Disconnected', 'color: #ef4444; font-weight: bold; font-size: 14px', {
        endpoint: API_CONFIG.BASE_URL,
        suggestion: 'Check if backend is running on https://localhost:7117'
      });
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

    // Handle network errors (dev server restart, connection issues)
    if (!error.response && error.code === 'ERR_NETWORK' && originalRequest) {
      originalRequest._retryCount = originalRequest._retryCount || 0;

      // Retry up to 3 times with exponential backoff
      if (originalRequest._retryCount < 3) {
        originalRequest._retryCount++;
        const delay = Math.pow(2, originalRequest._retryCount) * 1000; // 2s, 4s, 8s

        console.log(`Network error, retrying in ${delay}ms (attempt ${originalRequest._retryCount}/3)...`);

        await new Promise(resolve => setTimeout(resolve, delay));
        return axiosInstance(originalRequest);
      }
    }

    // Handle 401 Unauthorized - Token expired
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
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

    // If response type is blob or other non-json, it won't be an ApiResponse
    if (config.responseType && config.responseType !== 'json') {
      return {
        value: response.data as T,
        isSuccess: true,
        isFailure: false,
        error: null,
      };
    }

    return response.data;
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


// Export for manual API connection checking from console
export { checkApiConnection };

// Make it available globally in dev mode for easy debugging
if (import.meta.env.DEV) {
  const devWindow = window as typeof window & {
    checkApiConnection?: typeof checkApiConnection;
    apiConfig?: typeof API_CONFIG;
  };

  devWindow.checkApiConnection = checkApiConnection;
  devWindow.apiConfig = API_CONFIG;
  console.log('%c🔧 Dev Tools Available', 'color: #8b5cf6; font-weight: bold', {
    'checkApiConnection()': 'Check API connection status',
    'apiConfig': 'View current API configuration',
  });
}

export default axiosInstance;
