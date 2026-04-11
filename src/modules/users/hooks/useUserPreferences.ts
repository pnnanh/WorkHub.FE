/**
 * Hooks for user preferences
 */

import { createClientApiError, ensureApiResponseSuccess, unwrapApiResponse, useApiQuery, useApiMutation } from '../../../core/hooks/useApi';
import { getUserPreferences, updatePreferences } from '../api';
import { userKeys } from '../api/queryKeys';
import type { ApiError } from '../../../core/types/api.types';
import type { UserPreferences } from '../types';

export const useUserPreferences = (userId?: string) => {
  return useApiQuery<UserPreferences, ApiError>({
    queryKey: userKeys.preferences(userId),
    enabled: Boolean(userId),
    queryFn: async () => {
      if (!userId) throw createClientApiError('User id is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await getUserPreferences(userId);
      return unwrapApiResponse(response, 'Failed to load preferences');
    },
  });
};

export const useUpdatePreferences = () => {
  return useApiMutation<void, ApiError, UserPreferences>({
    mutationFn: async (preferences) => {
      const response = await updatePreferences(preferences);
      ensureApiResponseSuccess(response, 'Failed to update preferences');
    },
    meta: {
      invalidateQueries: [userKeys.preferences()],
    },
  });
};

export default useUserPreferences;
