/**
 * Hook to fetch organization statistics
 */

import { useApiQuery } from '@/core/hooks/useApi';
import { getOrganizationStatistics } from '../api/organizations.api';
import type { OrganizationStatistics } from '../types/organization.types';

export const useOrganizationStatistics = (organizationId?: string) => {
  return useApiQuery<OrganizationStatistics, Error>({
    queryKey: ['organization', organizationId, 'statistics'],
    enabled: Boolean(organizationId),
    queryFn: async () => {
      if (!organizationId) throw new Error('Organization ID is required');
      const response = await getOrganizationStatistics(organizationId);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load statistics');
      }
      return response.value;
    },
  });
};

export default useOrganizationStatistics;
