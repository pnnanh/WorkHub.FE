/**
 * Hook to fetch task statistics
 */

import { useApiQuery } from '../../../core/hooks/useApi';
import { getTaskStatistics } from '../api';
import type { TaskStatistics } from '../types';

export const useTaskStatistics = (
  organizationId?: string,
  teamId?: string,
  enabled: boolean = true
) => {
  return useApiQuery<TaskStatistics, Error>({
    queryKey: ['task-statistics', organizationId, teamId],
    enabled,
    queryFn: async () => {
      const response = await getTaskStatistics(organizationId, teamId);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load task statistics');
      }
      return response.value;
    },
  });
};

export default useTaskStatistics;
