/**
 * Hook to fetch overdue tasks
 */

import { useApiQuery } from '../../../core/hooks/useApi';
import { getOverdueTasks } from '../api';
import type { Task } from '../types';

export const useOverdueTasks = (enabled: boolean = true) => {
  return useApiQuery<Task[], Error>({
    queryKey: ['tasks', 'overdue'],
    enabled,
    queryFn: async () => {
      const response = await getOverdueTasks();
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load overdue tasks');
      }
      return response.value;
    },
  });
};

export default useOverdueTasks;
