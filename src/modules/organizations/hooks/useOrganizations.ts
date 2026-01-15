/**
 * Hook to fetch organizations list
 */

import { useApiQuery } from '../../../core/hooks/useApi';
import { listOrganizations } from '../api';
import type { OrganizationsQueryParams, Organization } from '../types';
import type { PaginatedResponse } from '../../../core/types/api.types';

export const useOrganizations = (params?: OrganizationsQueryParams) => {
  return useApiQuery<PaginatedResponse<Organization>, Error>({
    queryKey: ['organizations', params],
    queryFn: async () => {
      const response = await listOrganizations(params);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load organizations');
      }
      return response.value;
    },
  });
};

export default useOrganizations;
