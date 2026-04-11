import i18n from '../../config/i18n.config';
import type { ApiError } from '../types/api.types';

const ERROR_NAMESPACE = 'errors';

const STATUS_ERROR_CODE_MAP: Record<number, string> = {
  400: 'Validation.Failed',
  401: 'Auth.Unauthorized',
  403: 'Auth.Forbidden',
  404: 'General.NotFound',
  409: 'General.Conflict',
  429: 'General.RateLimitExceeded',
  500: 'General.InternalError',
  503: 'General.ServiceUnavailable',
};

const DEFAULT_ERROR_MESSAGES: Record<string, string> = {
  'Auth.AccountLocked': 'Your account has been locked after too many failed attempts.',
  'Auth.EmailExists': 'An account with this email already exists.',
  'Auth.EmailNotConfirmed': 'Please verify your email before signing in.',
  'Auth.Forbidden': 'You do not have permission to perform this action.',
  'Auth.InvalidCredentials': 'Invalid email or password. Please try again.',
  'Auth.InvalidRefreshToken': 'Your refresh token is invalid. Please sign in again.',
  'Auth.InvalidToken': 'The provided token is invalid.',
  'Auth.TokenExpired': 'Your session has expired. Please sign in again.',
  'Auth.TokenInvalid': 'Your session is no longer valid. Please sign in again.',
  'Auth.Unauthorized': 'You are not authorized to perform this action.',
  'Auth.UserNotActive': 'Your account is not active.',
  'Client.NetworkError': 'Unable to connect to the server. Please check your internet connection.',
  'Client.Timeout': 'The request took too long. Please try again.',
  'General.BadRequest': 'The request could not be processed.',
  'General.Conflict': 'The requested operation conflicts with the current state.',
  'General.InternalError': 'An unexpected error occurred.',
  'General.NotFound': 'The requested resource was not found.',
  'General.RateLimitExceeded': 'Too many requests. Please try again later.',
  'General.ServiceUnavailable': 'The service is temporarily unavailable. Please try again later.',
  'User.AlreadyVerified': 'This user has already been verified.',
  'User.InvalidPassword': 'The current password is incorrect.',
  'User.InvalidToken': 'The provided token is invalid or has expired.',
  'User.NoResetToken': 'No reset token was found for this account.',
  'User.NoVerificationToken': 'No verification token was found for this account.',
  'User.NotActive': 'Your account is not active.',
  'User.TokenExpired': 'The token has expired. Please request a new one.',
  'Validation.Failed': 'Please review the highlighted fields and try again.',
};

export const resolveErrorCodeMessage = (
  errorCode: string,
  metadata?: Record<string, unknown>
): string | null => {
  const translationKey = `${ERROR_NAMESPACE}:${errorCode}`;

  if (i18n.exists(translationKey, metadata)) {
    return i18n.t(translationKey, metadata);
  }

  return DEFAULT_ERROR_MESSAGES[errorCode] ?? null;
};

export const getStatusFallbackErrorCode = (statusCode: number): string | undefined => {
  return STATUS_ERROR_CODE_MAP[statusCode];
};

export const resolveApiErrorMessage = (error: ApiError): string => {
  if (error.code) {
    const translatedByCode = resolveErrorCodeMessage(error.code, error.metadata);
    if (translatedByCode) {
      return translatedByCode;
    }
  }

  if (error.message) {
    return error.message;
  }

  const fallbackErrorCode = getStatusFallbackErrorCode(error.statusCode);
  if (fallbackErrorCode) {
    const translatedByStatus = resolveErrorCodeMessage(fallbackErrorCode, error.metadata);
    if (translatedByStatus) {
      return translatedByStatus;
    }
  }

  return DEFAULT_ERROR_MESSAGES['General.InternalError'];
};

export default resolveApiErrorMessage;