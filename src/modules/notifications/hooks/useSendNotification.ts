import { useApiMutation, ensureApiResponseSuccess } from '@/core/hooks/useApi';
import type { ApiError } from '@/core/types/api.types';
import { sendNotification } from '../api/notification.api';
import type { SendNotificationRequest } from '../types/notification.types';

export const useSendNotification = () => {
  return useApiMutation<void, ApiError, SendNotificationRequest>({
    mutationFn: async (data) => {
      const response = await sendNotification(data);
      ensureApiResponseSuccess(response, 'Failed to send notification');
    },
    meta: {
      invalidateQueries: [['notifications']],
    },
  });
};
