/**
 * Hook to fetch team members
 */

import { createClientApiError, unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import { getTeamMembers } from '../api';
import { teamKeys } from '../api/queryKeys';
import type { TeamMembersQueryParams, TeamMember } from '../types';
import type { ApiError, PaginatedResponse } from '../../../core/types/api.types';

export const useTeamMembers = (teamId?: string, params?: TeamMembersQueryParams) => {
  return useApiQuery<PaginatedResponse<TeamMember>, ApiError>({
    queryKey: teamKeys.members(teamId, params),
    enabled: Boolean(teamId),
    queryFn: async () => {
      if (!teamId) throw createClientApiError('Team ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await getTeamMembers(teamId, params);
      return unwrapApiResponse(response, 'Failed to load members');
    },
  });
};

export default useTeamMembers;
