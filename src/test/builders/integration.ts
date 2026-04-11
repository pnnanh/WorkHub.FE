import type { UseQueryResult } from '@tanstack/react-query';
import { vi } from 'vitest';
import type { PaginatedResponse } from '@/core/types/api.types';

export const createPaginatedResponse = <T>(items: T[]): PaginatedResponse<T> => ({
  items,
  pageNumber: 1,
  pageSize: items.length || 10,
  totalCount: items.length,
  totalPages: 1,
  hasNextPage: false,
  hasPreviousPage: false,
});

export const createQueryResult = <TData>(
  options: {
    data?: TData;
    error?: unknown;
    isPending?: boolean;
    isLoading?: boolean;
  } = {}
): UseQueryResult<TData, Error> => {
  const isPending = options.isPending ?? false;
  const isLoading = options.isLoading ?? false;
  const hasError = Boolean(options.error);

  return {
    data: options.data,
    error: (options.error ?? null) as Error | null,
    isPending,
    isLoading,
    isError: hasError,
    isSuccess: !hasError,
    status: hasError ? 'error' : 'success',
    fetchStatus: 'idle',
    isFetched: true,
    isFetchedAfterMount: true,
    isFetching: false,
    isInitialLoading: isLoading,
    isLoadingError: hasError,
    isPaused: false,
    isPlaceholderData: false,
    isRefetchError: false,
    isRefetching: false,
    isStale: false,
    dataUpdatedAt: Date.now(),
    errorUpdatedAt: Date.now(),
    failureCount: 0,
    failureReason: null,
    errorUpdateCount: 0,
    refetch: vi.fn(),
    remove: vi.fn(),
    promise: Promise.resolve(options.data as TData),
  } as unknown as UseQueryResult<TData, Error>;
};

export const createMutationState = <TData = unknown, TVariables = unknown>(
  options: {
    mutate?: (variables: TVariables) => void;
    mutateAsync?: (variables: TVariables) => Promise<TData>;
    isPending?: boolean;
  } = {}
) => {
  return {
    mutate: options.mutate ?? vi.fn(),
    mutateAsync: options.mutateAsync ?? vi.fn(async () => undefined as TData),
    isPending: options.isPending ?? false,
  };
};
