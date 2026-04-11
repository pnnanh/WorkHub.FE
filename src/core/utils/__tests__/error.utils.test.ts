import { describe, it, expect, vi } from 'vitest';
import { AxiosError, AxiosHeaders } from 'axios';
import {
  isApiError,
  isAxiosError,
  getErrorMessage,
  toApiError,
  isNetworkError,
  isTimeoutError,
  isAuthError,
  isValidationError,
  getValidationErrors,
  getUserFriendlyError,
  logError,
} from '../error.utils';

function makeAxiosError(
  status?: number,
  data?: unknown,
  code?: string
): AxiosError {
  const error = new AxiosError(
    'Request failed',
    code ?? 'ERR_BAD_REQUEST',
    undefined,
    undefined,
    status
      ? {
          status,
          data,
          statusText: 'Error',
          headers: {},
          config: { headers: new AxiosHeaders() },
        }
      : undefined
  );
  return error;
}

describe('error.utils', () => {
  describe('isApiError', () => {
    it('returns true for parsed ApiError objects', () => {
      expect(
        isApiError({
          code: 'Auth.InvalidCredentials',
          type: 'Unauthorized',
          message: 'Invalid email or password',
          statusCode: 401,
        })
      ).toBe(true);
    });

    it('returns false for objects without the ApiError shape', () => {
      expect(isApiError({ message: 'oops' })).toBe(false);
    });
  });

  describe('isAxiosError', () => {
    it('returns true for AxiosError', () => {
      expect(isAxiosError(makeAxiosError(400))).toBe(true);
    });

    it('returns false for plain Error', () => {
      expect(isAxiosError(new Error('test'))).toBe(false);
    });

    it('returns false for non-error values', () => {
      expect(isAxiosError('string')).toBe(false);
      expect(isAxiosError({})).toBe(false);
    });
  });

  describe('getErrorMessage', () => {
    it('extracts message from axios error with response data.error.message', () => {
      const err = makeAxiosError(400, { error: { message: 'Bad input' } });
      expect(getErrorMessage(err)).toBe('Bad input');
    });

    it('extracts message from axios error with response data.message', () => {
      const err = makeAxiosError(400, { message: 'Something wrong' });
      expect(getErrorMessage(err)).toBe('Something wrong');
    });

    it('extracts detail from ProblemDetails payload', () => {
      const err = makeAxiosError(401, {
        title: 'Unauthorized',
        detail: 'Invalid email or password',
        errorCode: 'Auth.InvalidCredentials',
      });
      expect(getErrorMessage(err)).toBe('Invalid email or password');
    });

    it('extracts the first validation message from ValidationProblemDetails', () => {
      const err = makeAxiosError(400, {
        title: 'Validation Failed',
        errorCode: 'Validation.Failed',
        errors: {
          Email: ['Email is required'],
          Password: ['Password must be at least 8 characters'],
        },
      });
      expect(getErrorMessage(err)).toBe('Email is required');
    });

    it('returns network-friendly message for ERR_NETWORK without response', () => {
      const err = new AxiosError('Network Error', 'ERR_NETWORK');
      expect(getErrorMessage(err)).toContain('internet connection');
    });

    it('handles timeout errors', () => {
      const err = new AxiosError('timeout exceeded', 'ECONNABORTED');
      expect(getErrorMessage(err)).toBe('The request took too long. Please try again.');
    });

    it('returns network-friendly message for ERR_NETWORK', () => {
      const msg = getErrorMessage(new AxiosError('Network Error', 'ERR_NETWORK'));
      expect(msg).toContain('internet connection');
    });

    it('returns Error.message for standard errors', () => {
      expect(getErrorMessage(new Error('my error'))).toBe('my error');
    });

    it('returns string errors as-is', () => {
      expect(getErrorMessage('direct string')).toBe('direct string');
    });

    it('returns fallback for unknown error types', () => {
      expect(getErrorMessage(42)).toBe('An unexpected error occurred.');
      expect(getErrorMessage({})).toBe('An unexpected error occurred.');
    });
  });

  describe('toApiError', () => {
    it('converts axios error with response to ApiError', () => {
      const err = makeAxiosError(422, {
        title: 'Validation Failed',
        detail: 'Invalid field',
        errorCode: 'Validation.Failed',
        errors: { name: ['required'] },
      });
      const apiError = toApiError(err);
      expect(apiError.code).toBe('Validation.Failed');
      expect(apiError.type).toBe('Validation Failed');
      expect(apiError.message).toBe('Invalid field');
      expect(apiError.statusCode).toBe(422);
      expect(apiError.details).toEqual({ name: ['required'] });
    });

    it('converts axios error without structured error to ApiError', () => {
      const err = makeAxiosError(500, {});
      const apiError = toApiError(err);
      expect(apiError.statusCode).toBe(500);
      expect(apiError.type).toBe('Error');
    });

    it('preserves ApiError instances as-is', () => {
      const apiError = {
        code: 'Auth.InvalidCredentials',
        type: 'Unauthorized',
        message: 'Invalid email or password',
        statusCode: 401,
      };

      expect(toApiError(apiError)).toEqual(apiError);
    });

    it('converts network errors to client error codes', () => {
      const apiError = toApiError(new AxiosError('Network Error', 'ERR_NETWORK'));
      expect(apiError.code).toBe('Client.NetworkError');
      expect(apiError.statusCode).toBe(0);
    });

    it('converts non-axios error to ApiError with status 500', () => {
      const apiError = toApiError(new Error('some failure'));
      expect(apiError.statusCode).toBe(500);
      expect(apiError.message).toBe('some failure');
    });
  });

  describe('error type checks', () => {
    it('isNetworkError returns true for ERR_NETWORK', () => {
      expect(isNetworkError(new AxiosError('Net', 'ERR_NETWORK'))).toBe(true);
    });

    it('isNetworkError returns false for other errors', () => {
      expect(isNetworkError(makeAxiosError(500))).toBe(false);
      expect(isNetworkError(new Error('test'))).toBe(false);
    });

    it('isTimeoutError returns true for ECONNABORTED', () => {
      expect(isTimeoutError(new AxiosError('timeout', 'ECONNABORTED'))).toBe(true);
    });

    it('isTimeoutError returns false for other errors', () => {
      expect(isTimeoutError(makeAxiosError(400))).toBe(false);
    });

    it('isAuthError returns true for 401 and 403', () => {
      expect(isAuthError(makeAxiosError(401))).toBe(true);
      expect(isAuthError(makeAxiosError(403))).toBe(true);
    });

    it('isAuthError returns false for 400', () => {
      expect(isAuthError(makeAxiosError(400))).toBe(false);
    });

    it('isValidationError returns true for 400', () => {
      expect(isValidationError(makeAxiosError(400))).toBe(true);
    });

    it('isValidationError returns false for 500', () => {
      expect(isValidationError(makeAxiosError(500))).toBe(false);
    });
  });

  describe('getValidationErrors', () => {
    it('extracts details from axios error', () => {
      const err = makeAxiosError(400, {
        title: 'Validation Failed',
        errorCode: 'Validation.Failed',
        errors: { email: ['invalid'], name: ['required'] },
      });
      expect(getValidationErrors(err)).toEqual({ email: 'invalid', name: 'required' });
    });

    it('returns empty object for non-axios errors', () => {
      expect(getValidationErrors(new Error('test'))).toEqual({});
    });
  });

  describe('getUserFriendlyError', () => {
    it('returns network message for network errors', () => {
      const msg = getUserFriendlyError(new AxiosError('Net', 'ERR_NETWORK'));
      expect(msg).toContain('internet connection');
    });

    it('returns timeout message for timeout errors', () => {
      const msg = getUserFriendlyError(new AxiosError('t', 'ECONNABORTED'));
      expect(msg).toContain('took too long');
    });

    it('returns translated message for known backend error codes', () => {
      const msg = getUserFriendlyError(
        makeAxiosError(401, {
          title: 'Unauthorized',
          detail: 'Invalid email or password',
          errorCode: 'Auth.InvalidCredentials',
        })
      );
      expect(msg).toContain('Invalid email or password');
    });

    it('returns translated validation fallback for generic 400 errors', () => {
      const msg = getUserFriendlyError(
        makeAxiosError(400, {
          title: 'Validation Failed',
          errorCode: 'Validation.Failed',
        })
      );
      expect(msg).toContain('highlighted fields');
    });

    it('returns original message for other errors', () => {
      expect(getUserFriendlyError(new Error('custom'))).toBe('custom');
    });
  });

  describe('logError', () => {
    it('logs to console.error in dev mode', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      logError(new Error('test'), 'context');
      expect(spy).toHaveBeenCalled();
      spy.mockRestore();
    });
  });
});
