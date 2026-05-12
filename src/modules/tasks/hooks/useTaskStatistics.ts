/**
 * Hook to fetch task statistics
 */

import { unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import { getTaskStatistics } from '../api';
import { taskKeys } from '../api/queryKeys';
import type { ApiError } from '../../../core/types/api.types';
import type { TaskStatistics } from '../types';

export const useTaskStatistics = (
  organizationId?: string,
  teamId?: string,
  enabled: boolean = true
) => {
  return useApiQuery<TaskStatistics, ApiError>({
    queryKey: taskKeys.statistics(organizationId, teamId),
    enabled: enabled && Boolean(organizationId),
    queryFn: async () => {
      const response = await getTaskStatistics(organizationId!, teamId);
      return unwrapApiResponse(response, 'Failed to load task statistics');
    },
  });
};

export default useTaskStatistics;
