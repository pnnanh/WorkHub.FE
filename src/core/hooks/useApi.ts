/**
 * useApi hook
 * Thin wrappers around React Query with consistent defaults
 */

import { useMutation, useQuery, useQueryClient, QueryKey, UseMutationOptions, UseQueryOptions } from '@tanstack/react-query';
import { getUserFriendlyError, logError } from '../utils/error.utils';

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
    retry: 1,
    ...options,
    onError: (error, variables, context, mutationContext) => {
      logError(error, 'useApiMutation');
      options.onError?.(error, variables, context, mutationContext);
    },
    onSuccess: (data, variables, context, mutationContext) => {
      options.onSuccess?.(data, variables, context, mutationContext);
      if (options.meta && Array.isArray(options.meta.invalidateQueries)) {
        options.meta.invalidateQueries.forEach((key: unknown[]) => queryClient.invalidateQueries({ queryKey: key }));
      }
    },
  });
};

export const getApiErrorMessage = (error: unknown): string => getUserFriendlyError(error);
