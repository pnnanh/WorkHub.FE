/**
 * Hook to fetch tasks list
 */

import { unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import { listTasks } from '../api';
import type { TasksQueryParams, Task } from '../types';
import type { ApiError, PaginatedResponse } from '../../../core/types/api.types';

export const useTasks = (params?: TasksQueryParams) => {
  return useApiQuery<PaginatedResponse<Task>, ApiError>({
    queryKey: ['tasks', params],
    queryFn: async () => {
      const response = await listTasks(params);
      return unwrapApiResponse(response, 'Failed to load tasks');
    },
  });
};

export default useTasks;
