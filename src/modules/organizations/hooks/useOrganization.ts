/**
 * Hook to fetch organization details
 */

import { useApiQuery } from '../../../core/hooks/useApi';
import { getOrganization } from '../api';
import type { OrganizationDetails } from '../types';

export const useOrganization = (id?: string) => {
  return useApiQuery<OrganizationDetails, Error>({
    queryKey: ['organization', id],
    enabled: Boolean(id),
    queryFn: async () => {
      if (!id) throw new Error('Organization ID is required');
      const response = await getOrganization(id);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load organization');
      }
      return response.value;
    },
  });
};

export default useOrganization;
