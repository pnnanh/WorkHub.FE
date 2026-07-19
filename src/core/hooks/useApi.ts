/**
 * useApi hook
 * Thin wrappers around React Query with consistent defaults
 */

import { useMutation, useQuery, useQueryClient, QueryKey, UseMutationOptions, UseQueryOptions } from '@tanstack/react-query';
import type { ApiError, ApiResponse } from '../types/api.types';
import { getUserFriendlyError, logError } from '../utils/error.utils';

export const createClientApiError = (
  message: string,
  options?: Partial<Pick<ApiError, 'code' | 'statusCode' | 'type' | 'title' | 'details' | 'metadata'>>
): ApiError => {
  return {
    code: options?.code,
    type: options?.type || 'Error',
    title: options?.title || options?.type || 'Error',
    message,
    statusCode: options?.statusCode ?? 500,
    details: options?.details,
    metadata: options?.metadata,
  };
};

export const ensureApiResponseSuccess = <T>(response: ApiResponse<T>, fallbackMessage: string): void => {
  if (!response.isSuccess) {
    throw response.error ?? createClientApiError(fallbackMessage);
  }
};

export const unwrapApiResponse = <T>(response: ApiResponse<T>, fallbackMessage: string): T => {
  ensureApiResponseSuccess(response, fallbackMessage);

  if (response.value === null || response.value === undefined) {
    throw createClientApiError(fallbackMessage);
  }

  return response.value;
};

export const useApiQuery = <TQueryFnData = unknown, TError = unknown, TData = TQueryFnData, TQueryKey extends QueryKey = QueryKey>(
  options: UseQueryOptions<TQueryFnData, TError, TData, TQueryKey>
) => {
  return useQuery<TQueryFnData, TError, TData, TQueryKey>({
    retry: 1,
    refetchOnWindowFocus: false,
    ...options,
  });
};

export const useApiMutation = <TData = unknown, TError = unknown, TVariables = void, TContext = unknown>(
  options: UseMutationOptions<TData, TError, TVariables, TContext>
) => {
  const queryClient = useQueryClient();

  return useMutation<TData, TError, TVariables, TContext>({
    // Mutations must NOT retry automatically. POST/PUT/DELETE are not idempotent
    // — a retry on a failed-but-committed request would create duplicate records
    // or cause unintended side effects (e.g. double task creation).
    retry: 0,
    ...options,
    onError: (error, variables, context) => {
      logError(error, 'useApiMutation');
      // TanStack Query v5 changed UseMutationOptions.onError to 4 params; cast to the
      // 3-param signature we actually have from the internal mutation callback.
      (options.onError as ((e: TError, v: TVariables, c: TContext | undefined) => void) | undefined)?.(error, variables, context);
    },
    onSuccess: (data, variables, context) => {
      (options.onSuccess as ((d: TData, v: TVariables, c: TContext | undefined) => void) | undefined)?.(data, variables, context);
      if (options.meta && Array.isArray(options.meta.invalidateQueries)) {
        options.meta.invalidateQueries.forEach((key: unknown[]) => queryClient.invalidateQueries({ queryKey: key }));
      }
    },
  });
};

export const getApiErrorMessage = (error: unknown): string => getUserFriendlyError(error);
