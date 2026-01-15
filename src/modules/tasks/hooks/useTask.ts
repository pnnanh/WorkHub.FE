/**
 * Hook to fetch task details
 */

import { useApiQuery } from '../../../core/hooks/useApi';
import { getTask } from '../api';
import type { TaskDetails } from '../types';

export const useTask = (id?: string) => {
  return useApiQuery<TaskDetails, Error>({
    queryKey: ['task', id],
    enabled: Boolean(id),
    queryFn: async () => {
      if (!id) throw new Error('Task ID is required');
      const response = await getTask(id);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load task');
      }
      return response.value;
    },
  });
};

export default useTask;
