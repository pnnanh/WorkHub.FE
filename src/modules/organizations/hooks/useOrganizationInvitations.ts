/**
 * Hook to fetch organization invitations
 */

import { useApiQuery } from '@/core/hooks/useApi';
import { getInvitations } from '../api/organizations.api';
import type { OrganizationInvitation, InvitationsQueryParams } from '../types/organization.types';
import type { PaginatedResponse } from '@/core/types/api.types';

export const useOrganizationInvitations = (
  organizationId?: string,
  params?: InvitationsQueryParams
) => {
  return useApiQuery<PaginatedResponse<OrganizationInvitation>, Error>({
    queryKey: ['organization', organizationId, 'invitations', params],
    enabled: Boolean(organizationId),
    queryFn: async () => {
      if (!organizationId) throw new Error('Organization ID is required');
      const response = await getInvitations(organizationId, params);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load invitations');
      }
      return response.value;
    },
  });
};

export default useOrganizationInvitations;
