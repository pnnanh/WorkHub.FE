import { useApiQuery } from '../../../core/hooks/useApi';
import { searchTeams } from '../api';
import type { Team } from '../types';
import type { PaginatedResponse } from '../../../core/types/api.types';

export const useSearchTeams = (query: string) => {
  return useApiQuery<PaginatedResponse<Team>, Error>({
    queryKey: ['teams', 'search', query],
    enabled: query.length >= 2,
    queryFn: async () => {
      const response = await searchTeams(query);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to search teams');
      }
      return response.value;
    },
  });
};
