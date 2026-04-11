/**
 * Fetch a single user profile
 */

import { createClientApiError, unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import { getUserProfile } from '../api';
import { userKeys } from '../api/queryKeys';
import type { ApiError } from '../../../core/types/api.types';
import type { UserProfile } from '../types';

export const useUserProfile = (id?: string) => {
  return useApiQuery<UserProfile, ApiError>({
    queryKey: userKeys.profile(id),
    enabled: Boolean(id),
    queryFn: async () => {
      if (!id) throw createClientApiError('User id is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await getUserProfile(id);
      return unwrapApiResponse(response, 'Failed to load profile');
    },
  });
};

export default useUserProfile;
