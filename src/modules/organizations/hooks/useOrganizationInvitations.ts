/**
 * Hook to fetch organization invitations
 */

import { createClientApiError, unwrapApiResponse, useApiQuery } from '@/core/hooks/useApi';
import { getInvitations } from '../api/organizations.api';
import { organizationKeys } from '../api/queryKeys';
import type { OrganizationInvitation, InvitationsQueryParams } from '../types/organization.types';
import type { ApiError, PaginatedResponse } from '@/core/types/api.types';

export const useOrganizationInvitations = (
  organizationId?: string,
  params?: InvitationsQueryParams
) => {
  return useApiQuery<PaginatedResponse<OrganizationInvitation>, ApiError>({
    queryKey: organizationKeys.invitations(organizationId, params),
    enabled: Boolean(organizationId),
    queryFn: async () => {
      if (!organizationId) throw createClientApiError('Organization ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await getInvitations(organizationId, params);
      return unwrapApiResponse(response, 'Failed to load invitations');
    },
  });
};

export default useOrganizationInvitations;
