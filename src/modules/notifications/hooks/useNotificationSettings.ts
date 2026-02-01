/**
 * Hooks for notification settings
 */

import { useApiQuery, useApiMutation } from '@/core/hooks/useApi';
import { getNotificationSettings, updateNotificationSettings } from '../api/notification.api';

export interface NotificationSettingsPayload {
  emailNotifications?: Record<string, boolean>;
  pushNotifications?: Record<string, boolean>;
}

export const useNotificationSettings = (userId?: string) => {
  return useApiQuery<NotificationSettingsPayload, Error>({
    queryKey: ['notifications', 'settings', userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      if (!userId) throw new Error('User id is required');
      const response = await getNotificationSettings(userId);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load notification settings');
      }
      return response.value as NotificationSettingsPayload;
    },
  });
};

export const useUpdateNotificationSettings = () => {
  return useApiMutation<void, Error, NotificationSettingsPayload>({
    mutationFn: async (settings) => {
      const response = await updateNotificationSettings(settings);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to update notification settings');
      }
    },
    meta: {
      invalidateQueries: [['notifications', 'settings']],
    },
  });
};

export default useNotificationSettings;
