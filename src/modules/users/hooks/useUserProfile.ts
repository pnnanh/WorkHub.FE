/**
 * Fetch a single user profile
 */

import { useApiQuery } from '../../../core/hooks/useApi';
import { getUserProfile } from '../api';
import type { UserProfile } from '../types';

export const useUserProfile = (id?: string) => {
  return useApiQuery<UserProfile, Error>({
    queryKey: ['user', 'profile', id],
    enabled: Boolean(id),
    queryFn: async () => {
      if (!id) throw new Error('User id is required');
      const response = await getUserProfile(id);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load profile');
      }
      return response.value;
    },
  });
};

export default useUserProfile;
