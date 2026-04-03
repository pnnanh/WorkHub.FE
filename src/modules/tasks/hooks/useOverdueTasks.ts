/**
 * Hook to fetch overdue tasks
 */

import { unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import { getOverdueTasks } from '../api';
import type { ApiError } from '../../../core/types/api.types';
import type { Task } from '../types';

export const useOverdueTasks = (enabled: boolean = true) => {
  return useApiQuery<Task[], ApiError>({
    queryKey: ['tasks', 'overdue'],
    enabled,
    queryFn: async () => {
      const response = await getOverdueTasks();
      return unwrapApiResponse(response, 'Failed to load overdue tasks');
    },
  });
};

export default useOverdueTasks;
