/**
 * Hooks for notification settings
 */

import { createClientApiError, ensureApiResponseSuccess, unwrapApiResponse, useApiQuery, useApiMutation } from '@/core/hooks/useApi';
import { getNotificationSettings, updateNotificationSettings } from '../api/notification.api';
import { notificationKeys } from '../api/queryKeys';
import type { ApiError } from '@/core/types/api.types';
import type { NotificationSettingsPayload } from '../types/notification.types';

export type { NotificationSettingsPayload };

export const useNotificationSettings = (userId?: string) => {
  return useApiQuery<NotificationSettingsPayload, ApiError>({
    queryKey: notificationKeys.settings(userId),
    enabled: Boolean(userId),
    queryFn: async () => {
      if (!userId) throw createClientApiError('User id is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await getNotificationSettings(userId);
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
