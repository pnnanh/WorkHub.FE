/**
 * Update profile hook
 */

import { useApiMutation, getApiErrorMessage } from '../../../core/hooks/useApi';
import { updateUserProfile } from '../api';
import type { UpdateProfileRequest, UserProfile } from '../types';

export const useUpdateProfile = (userId: string | undefined) => {
  return useApiMutation<UserProfile | void, Error, UpdateProfileRequest>({
    mutationFn: async (payload) => {
      if (!userId) {
        throw new Error('User id is required to update profile');
      }
      const response = await updateUserProfile(userId, payload);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to update profile');
      }
      return undefined;
    },
    onError: (error) => {
      if (import.meta.env.DEV) {
        console.error('Update profile failed', getApiErrorMessage(error));
      }
    },
  });
};

export default useUpdateProfile;
