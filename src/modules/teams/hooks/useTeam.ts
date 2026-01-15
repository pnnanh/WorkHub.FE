/**
 * Hook to fetch team details
 */

import { useApiQuery } from '../../../core/hooks/useApi';
import { getTeam } from '../api';
import type { TeamDetails } from '../types';

export const useTeam = (id?: string) => {
  return useApiQuery<TeamDetails, Error>({
    queryKey: ['team', id],
    enabled: Boolean(id),
    queryFn: async () => {
      if (!id) throw new Error('Team ID is required');
      const response = await getTeam(id);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load team');
      }
      return response.value;
    },
  });
};

export default useTeam;
