/**
 * Hook to fetch overdue tasks
 */

import { unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import { getOverdueTasks, taskKeys } from '../api';
import type { ApiError } from '../../../core/types/api.types';
import type { Task } from '../types';

export const useOverdueTasks = (enabled: boolean = true) => {
  return useApiQuery<Task[], ApiError>({
    queryKey: taskKeys.overdue(),
    enabled,
    queryFn: async () => {
      const response = await getOverdueTasks();
      return unwrapApiResponse(response, 'Failed to load overdue tasks');
    },
  });
};

export default useOverdueTasks;
