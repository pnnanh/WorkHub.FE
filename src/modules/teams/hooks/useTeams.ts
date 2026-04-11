/**
 * Hook to fetch teams list
 */

import { unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import { listTeams } from '../api';
import { teamKeys } from '../api/queryKeys';
import type { TeamsQueryParams, Team } from '../types';
import type { ApiError, PaginatedResponse } from '../../../core/types/api.types';

export const useTeams = (params?: TeamsQueryParams) => {
  return useApiQuery<PaginatedResponse<Team>, ApiError>({
    queryKey: teamKeys.list(params),
    queryFn: async () => {
      const response = await listTeams(params);
      return unwrapApiResponse(response, 'Failed to load teams');
    },
  });
};

export default useTeams;
