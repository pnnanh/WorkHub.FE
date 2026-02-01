/**
 * Hooks for user preferences
 */

import { useApiQuery, useApiMutation } from '../../../core/hooks/useApi';
import { getUserPreferences, updatePreferences } from '../api';
import type { UserPreferences } from '../types';

export const useUserPreferences = (userId?: string) => {
  return useApiQuery<UserPreferences, Error>({
    queryKey: ['user', 'preferences', userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      if (!userId) throw new Error('User id is required');
      const response = await getUserPreferences(userId);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load preferences');
      }
      return response.value;
    },
  });
};

export const useUpdatePreferences = () => {
  return useApiMutation<void, Error, UserPreferences>({
    mutationFn: async (preferences) => {
      const response = await updatePreferences(preferences);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to update preferences');
      }
    },
    meta: {
      invalidateQueries: [['user', 'preferences']],
    },
  });
};

export default useUserPreferences;
