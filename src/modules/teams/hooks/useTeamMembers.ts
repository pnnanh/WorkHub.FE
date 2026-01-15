/**
 * Hook to fetch team members
 */

import { useApiQuery } from '../../../core/hooks/useApi';
import { getTeamMembers } from '../api';
import type { TeamMembersQueryParams, TeamMember } from '../types';
import type { PaginatedResponse } from '../../../core/types/api.types';

export const useTeamMembers = (teamId?: string, params?: TeamMembersQueryParams) => {
  return useApiQuery<PaginatedResponse<TeamMember>, Error>({
    queryKey: ['team', teamId, 'members', params],
    enabled: Boolean(teamId),
    queryFn: async () => {
      if (!teamId) throw new Error('Team ID is required');
      const response = await getTeamMembers(teamId, params);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load members');
      }
      return response.value;
    },
  });
};

export default useTeamMembers;
