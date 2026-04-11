/**
 * Error handling utilities
 */

import type { ApiError } from '../types/api.types';
import { AxiosError } from 'axios';
import { trackError } from './telemetry';
import {
  getStatusFallbackErrorCode,
  resolveApiErrorMessage,
  resolveErrorCodeMessage,
} from './error-code-resolver';

type ProblemDetailsPayload = {
  title?: string;
  detail?: string;
  status?: number;
  errorCode?: string;
  metadata?: Record<string, unknown>;
  errors?: Record<string, string[] | string>;
  traceId?: string;
  timestamp?: string;
  message?: string;
  error?: {
    code?: string;
    type?: string;
    message?: string;
    details?: Record<string, string[] | string>;
  };
};

const DEFAULT_ERROR_TYPE = 'Error';
const DEFAULT_ERROR_CODE = 'General.InternalError';

const getFallbackErrorMessage = (errorCode = DEFAULT_ERROR_CODE): string => {
  return resolveErrorCodeMessage(errorCode) ?? 'An unexpected error occurred';
};

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null;
};

export const isApiError = (error: unknown): error is ApiError => {
  return isRecord(error) && typeof error.message === 'string' && typeof error.statusCode === 'number';
};

const normalizeDetails = (details: unknown): Record<string, string[]> | undefined => {
  if (!isRecord(details)) {
    return undefined;
  }

  const normalizedEntries = Object.entries(details)
    .map(([field, messages]) => {
      if (Array.isArray(messages)) {
        const validMessages = messages.filter((message): message is string => typeof message === 'string');
        return validMessages.length > 0 ? [field, validMessages] : null;
      }

      if (typeof messages === 'string') {
        return [field, [messages]] as const;
      }

      return null;
    })
    .filter((entry): entry is [string, string[]] => entry !== null);

  return normalizedEntries.length > 0 ? Object.fromEntries(normalizedEntries) : undefined;
};

const getFirstValidationMessage = (details?: Record<string, string[]>): string | undefined => {
  if (!details) {
    return undefined;
  }

  for (const messages of Object.values(details)) {
    if (messages.length > 0) {
      return messages[0];
    }
  }

  return undefined;
};

const getProblemDetailsPayload = (error: AxiosError): ProblemDetailsPayload | null => {
  if (!error.response?.data || !isRecord(error.response.data)) {
    return null;
  }

  return error.response.data as ProblemDetailsPayload;
};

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
  if (isApiError(error)) {
    return error.message || resolveApiErrorMessage(error);
  }

  // Axios error with response
  if (isAxiosError(error) && error.response?.data) {
    const data = getProblemDetailsPayload(error);
    const details = normalizeDetails(data?.errors ?? data?.error?.details);
    const errorCode = data?.errorCode || data?.error?.code;
    const translatedByCode = errorCode ? resolveErrorCodeMessage(errorCode, data?.metadata) : null;
    const translatedByStatus = data?.status
      ? resolveErrorCodeMessage(getStatusFallbackErrorCode(data.status) ?? DEFAULT_ERROR_CODE, data?.metadata)
      : null;

    return (
      data?.detail ||
      data?.error?.message ||
      data?.message ||
      getFirstValidationMessage(details) ||
      translatedByCode ||
      data?.title ||
      translatedByStatus ||
      getFallbackErrorMessage()
    );
  }

  // Axios error without response
  if (isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') {
      return getFallbackErrorMessage('Client.Timeout');
    }
    if (error.code === 'ERR_NETWORK') {
      return getFallbackErrorMessage('Client.NetworkError');
    }
    return error.message || getFallbackErrorMessage();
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
  return getFallbackErrorMessage();
};

/**
 * Convert error to ApiError format
 */
export const toApiError = (error: unknown): ApiError => {
  if (isApiError(error)) {
    return error;
  }

  if (isAxiosError(error) && error.response) {
    const data = getProblemDetailsPayload(error);
    const details = normalizeDetails(data?.errors ?? data?.error?.details);
    const type = data?.error?.type || data?.title || DEFAULT_ERROR_TYPE;

    return {
      code: data?.errorCode || data?.error?.code,
      type,
      title: data?.title,
      message: getErrorMessage(error),
      statusCode: data?.status || error.response.status,
      details,
      metadata: data?.metadata,
      traceId: data?.traceId,
      timestamp: data?.timestamp,
    };
  }

  if (isAxiosError(error)) {
    if (error.code === 'ERR_NETWORK') {
      return {
        code: 'Client.NetworkError',
        type: 'NetworkError',
        title: 'Network Error',
        message: getFallbackErrorMessage('Client.NetworkError'),
        statusCode: 0,
      };
    }

    if (error.code === 'ECONNABORTED') {
      return {
        code: 'Client.Timeout',
        type: 'TimeoutError',
        title: 'Timeout',
        message: getFallbackErrorMessage('Client.Timeout'),
        statusCode: 0,
      };
    }
  }

  return {
    type: DEFAULT_ERROR_TYPE,
    title: DEFAULT_ERROR_TYPE,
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
  const apiError = toApiError(error);

  if (!apiError.details) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(apiError.details)
      .map(([field, messages]) => [field, messages[0]])
      .filter((entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].length > 0)
  );
};

/**
 * Log error to console (in development) or to error tracking service (in production)
 */
export const logError = (error: unknown, context?: string): void => {
  const contextStr = context ? `[${context}]` : '';

  if (import.meta.env.DEV) {
    console.error(`${contextStr} Error:`, error);
  } else {
    trackError(error, context || 'error.utils');
  }
};

/**
 * Create a user-friendly error message
 */
export const getUserFriendlyError = (error: unknown): string => {
  return resolveApiErrorMessage(toApiError(error));
};

export const getDisplayErrorMessage = (error: unknown, fallbackMessage?: string): string => {
  if (error !== null && error !== undefined) {
    return getUserFriendlyError(error);
  }

  return fallbackMessage ?? getFallbackErrorMessage();
};

export default {
  isAxiosError,
  isApiError,
  getErrorMessage,
  toApiError,
  isNetworkError,
  isTimeoutError,
  isAuthError,
  isValidationError,
  getValidationErrors,
  logError,
  getUserFriendlyError,
  getDisplayErrorMessage,
};
