/**
 * Update profile hook
 */

import { createClientApiError, ensureApiResponseSuccess, useApiMutation, getApiErrorMessage } from '../../../core/hooks/useApi';
import type { ApiError } from '../../../core/types/api.types';
import { updateUserProfile } from '../api';
import type { UpdateProfileRequest, UserProfile } from '../types';

export const useUpdateProfile = (userId: string | undefined) => {
  return useApiMutation<UserProfile | void, ApiError, UpdateProfileRequest>({
    mutationFn: async (payload) => {
      if (!userId) {
        throw createClientApiError('User id is required to update profile', { code: 'General.BadRequest', statusCode: 400 });
      }
      const response = await updateUserProfile(userId, payload);
      ensureApiResponseSuccess(response, 'Failed to update profile');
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
