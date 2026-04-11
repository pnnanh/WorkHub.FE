/**
 * Hook to fetch team details
 */

import { createClientApiError, unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import { getTeam } from '../api';
import { teamKeys } from '../api/queryKeys';
import type { ApiError } from '../../../core/types/api.types';
import type { TeamDetails } from '../types';

export const useTeam = (id?: string) => {
  return useApiQuery<TeamDetails, ApiError>({
    queryKey: teamKeys.detail(id),
    enabled: Boolean(id),
    queryFn: async () => {
      if (!id) throw createClientApiError('Team ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await getTeam(id);
      return unwrapApiResponse(response, 'Failed to load team');
    },
  });
};

export default useTeam;
