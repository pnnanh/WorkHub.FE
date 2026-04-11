import { unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import { getMyTasks } from '../api';
import { taskKeys } from '../api/queryKeys';
import type { Task, TasksQueryParams } from '../types';
import type { ApiError, PaginatedResponse } from '../../../core/types/api.types';

export const useMyTasks = (params?: TasksQueryParams) => {
  return useApiQuery<PaginatedResponse<Task>, ApiError>({
    queryKey: taskKeys.mine(params),
    queryFn: async () => {
      const response = await getMyTasks(params);
      return unwrapApiResponse(response, 'Failed to load my tasks');
    },
  });
};
