import { useApiQuery } from '@/core/hooks/useApi';
import { getNotifications, getUnreadCount } from '../api/notification.api';
import type { GetNotificationsParams } from '../types/notification.types';

export const useNotifications = (params?: GetNotificationsParams) => {
  return useApiQuery({
    queryKey: ['notifications', params],
    queryFn: () => getNotifications(params),
  });
};

export const useUnreadCount = () => {
  return useApiQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: () => getUnreadCount(),
    refetchInterval: 30000, // Refresh every 30 seconds
  });
};
