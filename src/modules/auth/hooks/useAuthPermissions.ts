import { unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import type { ApiError } from '../../../core/types/api.types';
import { getAuthPermissions } from '../api';

const authPermissionKeys = {
  all: () => ['auth', 'permissions'] as const,
};

export const useAuthPermissions = () => {
  return useApiQuery<string[], ApiError>({
    queryKey: authPermissionKeys.all(),
    queryFn: async () => {
      const response = await getAuthPermissions();
      return unwrapApiResponse(response, 'Failed to load auth permissions');
    },
  });
};

export default useAuthPermissions;
