import { useApiQuery } from '../../../core/hooks/useApi';
import { getMyTasks } from '../api';
import type { Task, TasksQueryParams } from '../types';
import type { PaginatedResponse } from '../../../core/types/api.types';

export const useMyTasks = (params?: TasksQueryParams) => {
  return useApiQuery<PaginatedResponse<Task>, Error>({
    queryKey: ['tasks', 'my', params],
    queryFn: async () => {
      const response = await getMyTasks(params);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load my tasks');
      }
      return response.value;
    },
  });
};
