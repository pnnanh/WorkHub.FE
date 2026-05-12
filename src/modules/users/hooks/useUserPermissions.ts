/**
 * Hook for current user permissions
 */

import { unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import type { ApiError } from '../../../core/types/api.types';
import { getCurrentUserPermissions } from '../api';
import { userKeys } from '../api/queryKeys';

export const useUserPermissions = () => {
  return useApiQuery<import('../types').UserPermissionsDto, ApiError>({
    queryKey: userKeys.permissions(),
    queryFn: async () => {
      const response = await getCurrentUserPermissions();
      return unwrapApiResponse(response, 'Failed to load current user permissions');
    },
  });
};

export default useUserPermissions;
