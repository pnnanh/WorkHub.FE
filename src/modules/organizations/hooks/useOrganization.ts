/**
 * Hook to fetch organization details
 */

import { createClientApiError, unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import { getOrganization } from '../api';
import { organizationKeys } from '../api/queryKeys';
import type { ApiError } from '../../../core/types/api.types';
import type { OrganizationDetails } from '../types';

export const useOrganization = (id?: string) => {
  return useApiQuery<OrganizationDetails, ApiError>({
    queryKey: organizationKeys.detail(id),
    enabled: Boolean(id),
    queryFn: async () => {
      if (!id) throw createClientApiError('Organization ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await getOrganization(id);
      return unwrapApiResponse(response, 'Failed to load organization');
    },
  });
};

export default useOrganization;
