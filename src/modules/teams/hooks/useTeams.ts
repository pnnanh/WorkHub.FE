/**
 * Hook to fetch teams list
 */

import { useApiQuery } from '../../../core/hooks/useApi';
import { listTeams } from '../api';
import type { TeamsQueryParams, Team } from '../types';
import type { PaginatedResponse } from '../../../core/types/api.types';

export const useTeams = (params?: TeamsQueryParams) => {
  return useApiQuery<PaginatedResponse<Team>, Error>({
    queryKey: ['teams', params],
    queryFn: async () => {
      const response = await listTeams(params);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load teams');
      }
      return response.value;
    },
  });
};

export default useTeams;
