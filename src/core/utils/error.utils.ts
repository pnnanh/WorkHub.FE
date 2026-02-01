/**
 * Error handling utilities
 */

import type { ApiError } from '../types/api.types';
import { AxiosError } from 'axios';
import { trackError } from './telemetry';

/**
 * Check if error is an Axios error
 */
export const isAxiosError = (error: unknown): error is AxiosError => {
  return (error as AxiosError).isAxiosError === true;
};

/**
 * Extract error message from various error types
 */
export const getErrorMessage = (error: unknown): string => {
  // Axios error with response
  if (isAxiosError(error) && error.response?.data) {
    const data = error.response.data as { error?: { message?: string }; message?: string };
    return data.error?.message || data.message || 'An unexpected error occurred';
  }

  // Axios error without response
  if (isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') {
      return 'Request timeout. Please try again.';
    }
    if (error.code === 'ERR_NETWORK') {
      return 'Network error. Please check your connection.';
    }
    return error.message || 'An unexpected error occurred';
  }

  // Standard Error object
  if (error instanceof Error) {
    return error.message;
  }

  // String error
  if (typeof error === 'string') {
    return error;
  }

  // Unknown error
  return 'An unexpected error occurred';
};

/**
 * Convert error to ApiError format
 */
export const toApiError = (error: unknown): ApiError => {
  if (isAxiosError(error) && error.response) {
    const data = error.response.data as {
      error?: {
        type?: string;
        message?: string;
        details?: Record<string, unknown>;
      };
    };

    return {
      type: data.error?.type || 'Error',
      message: data.error?.message || getErrorMessage(error),
      statusCode: error.response.status,
      details: data.error?.details,
    };
  }

  return {
    type: 'Error',
    message: getErrorMessage(error),
    statusCode: 500,
  };
};

/**
 * Check if error is a network error
 */
export const isNetworkError = (error: unknown): boolean => {
  return isAxiosError(error) && error.code === 'ERR_NETWORK';
};

/**
 * Check if error is a timeout error
 */
export const isTimeoutError = (error: unknown): boolean => {
  return isAxiosError(error) && error.code === 'ECONNABORTED';
};

/**
 * Check if error is an authorization error
 */
export const isAuthError = (error: unknown): boolean => {
  if (isAxiosError(error) && error.response) {
    return error.response.status === 401 || error.response.status === 403;
  }
  return false;
};

/**
 * Check if error is a validation error
 */
export const isValidationError = (error: unknown): boolean => {
  if (isAxiosError(error) && error.response) {
    return error.response.status === 400;
  }
  return false;
};

/**
 * Get validation errors from API response
 */
export const getValidationErrors = (error: unknown): Record<string, string> => {
  if (isAxiosError(error) && error.response?.data) {
    const data = error.response.data as {
      error?: {
        details?: Record<string, string>;
      };
    };
    return data.error?.details || {};
  }
  return {};
};

/**
 * Log error to console (in development) or to error tracking service (in production)
 */
export const logError = (error: unknown, context?: string): void => {
  const errorMessage = getErrorMessage(error);
  const contextStr = context ? `[${context}]` : '';

  if (import.meta.env.DEV) {
    console.error(`${contextStr} Error:`, error);
  } else {
    trackError(error, context || 'error.utils');
    console.error(`${contextStr} ${errorMessage}`);
  }
};

/**
 * Create a user-friendly error message
 */
export const getUserFriendlyError = (error: unknown): string => {
  if (isNetworkError(error)) {
    return 'Unable to connect to the server. Please check your internet connection.';
  }

  if (isTimeoutError(error)) {
    return 'The request took too long. Please try again.';
  }

  if (isAuthError(error)) {
    return 'You are not authorized to perform this action.';
  }

  if (isValidationError(error)) {
    return 'Please check your input and try again.';
  }

  return getErrorMessage(error);
};

export default {
  isAxiosError,
  getErrorMessage,
  toApiError,
  isNetworkError,
  isTimeoutError,
  isAuthError,
  isValidationError,
  getValidationErrors,
  logError,
  getUserFriendlyError,
};
