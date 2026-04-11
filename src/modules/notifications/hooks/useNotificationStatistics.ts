import { unwrapApiResponse, useApiQuery } from '@/core/hooks/useApi';
import { getNotificationStatistics } from '../api/notification.api';
import { notificationKeys } from '../api/queryKeys';
import type { ApiError } from '@/core/types/api.types';

export const useNotificationStatistics = () => {
  return useApiQuery<Record<string, unknown>, ApiError>({
    queryKey: notificationKeys.statistics(),
    queryFn: async () => {
      const response = await getNotificationStatistics();
      return unwrapApiResponse(response, 'Failed to load notification statistics');
    },
  });
};
