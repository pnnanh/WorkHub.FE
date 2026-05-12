import { unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import type { ApiError } from '../../../core/types/api.types';
import { getAuthPermissions } from '../api';
import type { AuthPermissionsDto } from '../api/auth.api';

const authPermissionKeys = {
  all: () => ['auth', 'permissions'] as const,
};

export const useAuthPermissions = () => {
  return useApiQuery<AuthPermissionsDto, ApiError>({
    queryKey: authPermissionKeys.all(),
    queryFn: async () => {
      const response = await getAuthPermissions();
      return unwrapApiResponse(response, 'Failed to load auth permissions');
    },
  });
};

export default useAuthPermissions;
