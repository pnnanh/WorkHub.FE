/**
 * Hook to fetch team statistics
 */

import { useApiQuery } from '../../../core/hooks/useApi';
import { getTeamStatistics } from '../api';

export interface TeamStatistics {
  memberCount?: number;
  activeTasksCount?: number;
  completedTasksCount?: number;
  overdueTasksCount?: number;
  meetingsCount?: number;
}

export const useTeamStatistics = (teamId?: string) => {
  return useApiQuery<TeamStatistics, Error>({
    queryKey: ['team', teamId, 'statistics'],
    enabled: Boolean(teamId),
    queryFn: async () => {
      if (!teamId) throw new Error('Team ID is required');
      const response = await getTeamStatistics(teamId);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load team statistics');
      }
      return response.value as TeamStatistics;
    },
  });
};

export default useTeamStatistics;
