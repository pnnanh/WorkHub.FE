/**
 * Hook to fetch organization statistics
 */

import { createClientApiError, unwrapApiResponse, useApiQuery } from '@/core/hooks/useApi';
import { getOrganizationStatistics } from '../api/organizations.api';
import { organizationKeys } from '../api/queryKeys';
import type { ApiError } from '@/core/types/api.types';
import type { OrganizationStatistics } from '../types/organization.types';

export const useOrganizationStatistics = (organizationId?: string) => {
  return useApiQuery<OrganizationStatistics, ApiError>({
    queryKey: organizationKeys.statistics(organizationId),
    enabled: Boolean(organizationId),
    queryFn: async () => {
      if (!organizationId) throw createClientApiError('Organization ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await getOrganizationStatistics(organizationId);
      return unwrapApiResponse(response, 'Failed to load statistics');
    },
  });
};

export default useOrganizationStatistics;
