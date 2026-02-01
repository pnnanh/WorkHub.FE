/**
 * Hook to fetch task history
 */

import { useApiQuery } from '../../../core/hooks/useApi';
import { getTaskHistory } from '../api';
import type { TaskHistoryEntry } from '../types';

export const useTaskHistory = (taskId?: string, enabled: boolean = true) => {
  return useApiQuery<TaskHistoryEntry[], Error>({
    queryKey: ['task-history', taskId],
    enabled: Boolean(taskId) && enabled,
    queryFn: async () => {
      if (!taskId) throw new Error('Task ID is required');
      const response = await getTaskHistory(taskId);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load task history');
      }
      return response.value;
    },
  });
};

export default useTaskHistory;
