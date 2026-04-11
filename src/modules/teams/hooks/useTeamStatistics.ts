/**
 * Hook to fetch team statistics
 */

import { createClientApiError, unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import type { ApiError } from '../../../core/types/api.types';
import { getTeamStatistics } from '../api';
import { teamKeys } from '../api/queryKeys';

export interface TeamStatistics {
  memberCount?: number;
  activeTasksCount?: number;
  completedTasksCount?: number;
  overdueTasksCount?: number;
  meetingsCount?: number;
}

export const useTeamStatistics = (teamId?: string) => {
  return useApiQuery<TeamStatistics, ApiError>({
    queryKey: teamKeys.statistics(teamId),
    enabled: Boolean(teamId),
    queryFn: async () => {
      if (!teamId) throw createClientApiError('Team ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await getTeamStatistics(teamId);
      return unwrapApiResponse(response, 'Failed to load team statistics') as TeamStatistics;
    },
  });
};

export default useTeamStatistics;
