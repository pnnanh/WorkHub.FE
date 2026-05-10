/**
 * Hooks for notification settings
 */

import { ensureApiResponseSuccess, unwrapApiResponse, useApiQuery, useApiMutation } from '@/core/hooks/useApi';
import { getNotificationSettings, updateNotificationSettings } from '../api/notification.api';
import { notificationKeys } from '../api/queryKeys';
import type { ApiError } from '@/core/types/api.types';
import type { NotificationSettingsPayload } from '../types/notification.types';
import { useAuth } from '@/core/hooks/useAuth';

export type { NotificationSettingsPayload };

export const useNotificationSettings = () => {
  const { user } = useAuth();

  return useApiQuery<NotificationSettingsPayload, ApiError>({
    queryKey: notificationKeys.settings(user?.id),
    enabled: Boolean(user?.id),
    queryFn: async () => {
      const response = await getNotificationSettings(user!.id);
      return unwrapApiResponse(response, 'Failed to load notification settings') as NotificationSettingsPayload;
    },
  });
};

export const useUpdateNotificationSettings = () => {
  return useApiMutation<void, ApiError, NotificationSettingsPayload>({
    mutationFn: async (settings) => {
      const response = await updateNotificationSettings(settings);
      ensureApiResponseSuccess(response, 'Failed to update notification settings');
    },
    meta: {
      invalidateQueries: [notificationKeys.settings()],
    },
  });
};

export default useNotificationSettings;
