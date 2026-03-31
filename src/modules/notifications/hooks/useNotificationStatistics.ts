import { useApiQuery } from '@/core/hooks/useApi';
import { getNotificationStatistics } from '../api/notification.api';

export const useNotificationStatistics = () => {
  return useApiQuery<Record<string, unknown>, Error>({
    queryKey: ['notifications', 'statistics'],
    queryFn: async () => {
      const response = await getNotificationStatistics();
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load notification statistics');
      }
      return response.value;
    },
  });
};
