/**
 * Hook to fetch organizations list
 */

import { unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import { listOrganizations } from '../api';
import { organizationKeys } from '../api/queryKeys';
import type { OrganizationsQueryParams, Organization } from '../types';
import type { ApiError, PaginatedResponse } from '../../../core/types/api.types';

export const useOrganizations = (params?: OrganizationsQueryParams) => {
  return useApiQuery<PaginatedResponse<Organization>, ApiError>({
    queryKey: organizationKeys.list(params),
    queryFn: async () => {
      const response = await listOrganizations(params);
      return unwrapApiResponse(response, 'Failed to load organizations');
    },
  });
};

export default useOrganizations;
