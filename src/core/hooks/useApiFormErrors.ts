import { useEffect } from 'react';
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import type { ApiError } from '../types/api.types';
import { getApiErrorMessage } from './useApi';

const normalizeFieldName = (fieldName: string): string => {
  if (!fieldName) {
    return fieldName;
  }

  return fieldName
    .split('.')
    .map((segment) => (segment ? `${segment.charAt(0).toLowerCase()}${segment.slice(1)}` : segment))
    .join('.');
};

export const applyApiFormErrors = <TFieldValues extends FieldValues>(
  error: ApiError | null | undefined,
  setError: UseFormSetError<TFieldValues>
): void => {
  if (!error?.details) {
    return;
  }

  Object.entries(error.details).forEach(([fieldName, messages]) => {
    const message = messages[0];

    if (!message) {
      return;
    }

    setError(normalizeFieldName(fieldName) as Path<TFieldValues>, {
      type: 'server',
      message,
    });
  });
};

export const useApiFormErrors = <TFieldValues extends FieldValues>(
  error: ApiError | null | undefined,
  setError: UseFormSetError<TFieldValues>
): void => {
  useEffect(() => {
    if (error?.code === 'Validation.Failed') {
      applyApiFormErrors(error, setError);
    }
  }, [error, setError]);
};

export const getApiFormErrorMessage = (error?: ApiError | null): string | null => {
  if (!error) {
    return null;
  }

  if (error.code === 'Validation.Failed' && error.details && Object.keys(error.details).length > 0) {
    return null;
  }

  return getApiErrorMessage(error);
};