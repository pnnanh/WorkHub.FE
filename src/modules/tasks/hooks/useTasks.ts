/**
 * Hook to fetch tasks list
 */

import { useApiQuery } from '../../../core/hooks/useApi';
import { listTasks } from '../api';
import type { TasksQueryParams, Task } from '../types';
import type { PaginatedResponse } from '../../../core/types/api.types';

export const useTasks = (params?: TasksQueryParams) => {
  return useApiQuery<PaginatedResponse<Task>, Error>({
    queryKey: ['tasks', params],
    queryFn: async () => {
      const response = await listTasks(params);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load tasks');
      }
      return response.value;
    },
  });
};

export default useTasks;
