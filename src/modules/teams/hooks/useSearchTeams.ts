import { unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import { searchTeams } from '../api';
import { teamKeys } from '../api/queryKeys';
import type { Team } from '../types';
import type { ApiError, PaginatedResponse } from '../../../core/types/api.types';

export const useSearchTeams = (query: string) => {
  return useApiQuery<PaginatedResponse<Team>, ApiError>({
    queryKey: teamKeys.search(query),
    enabled: query.length >= 2,
    queryFn: async () => {
      const response = await searchTeams(query);
      return unwrapApiResponse(response, 'Failed to search teams');
    },
  });
};
