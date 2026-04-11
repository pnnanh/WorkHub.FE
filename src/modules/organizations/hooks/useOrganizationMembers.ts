/**
 * Hook to fetch organization members
 */

import { createClientApiError, unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import { getOrganizationMembers } from '../api';
import { organizationKeys } from '../api/queryKeys';
import type { OrganizationMembersQueryParams, OrganizationMember } from '../types';
import type { ApiError, PaginatedResponse } from '../../../core/types/api.types';

export const useOrganizationMembers = (
  organizationId?: string,
  params?: OrganizationMembersQueryParams
) => {
  return useApiQuery<PaginatedResponse<OrganizationMember>, ApiError>({
    queryKey: organizationKeys.members(organizationId, params),
    enabled: Boolean(organizationId),
    queryFn: async () => {
      if (!organizationId) throw createClientApiError('Organization ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await getOrganizationMembers(organizationId, params);
      return unwrapApiResponse(response, 'Failed to load members');
    },
  });
};

export default useOrganizationMembers;
