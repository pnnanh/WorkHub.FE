/**
 * Hook to fetch organization members
 */

import { useApiQuery } from '../../../core/hooks/useApi';
import { getOrganizationMembers } from '../api';
import type { OrganizationMembersQueryParams, OrganizationMember } from '../types';
import type { PaginatedResponse } from '../../../core/types/api.types';

export const useOrganizationMembers = (
  organizationId?: string,
  params?: OrganizationMembersQueryParams
) => {
  return useApiQuery<PaginatedResponse<OrganizationMember>, Error>({
    queryKey: ['organization', organizationId, 'members', params],
    enabled: Boolean(organizationId),
    queryFn: async () => {
      if (!organizationId) throw new Error('Organization ID is required');
      const response = await getOrganizationMembers(organizationId, params);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load members');
      }
      return response.value;
    },
  });
};

export default useOrganizationMembers;
