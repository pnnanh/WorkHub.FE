import { useApiQuery } from '@/core/hooks/useApi';
import { getNotifications, getUnreadCount } from '../api/notification.api';
import { notificationKeys } from '../api/queryKeys';
import type { GetNotificationsParams } from '../types/notification.types';

export const useNotifications = (params?: GetNotificationsParams) => {
  return useApiQuery({
    queryKey: notificationKeys.list(params),
    queryFn: () => getNotifications(params),
    // Notifications are pushed in real-time; treat cached list as always stale.
    staleTime: 0,
  });
};

export const useUnreadCount = () => {
  return useApiQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: () => getUnreadCount(),
    refetchInterval: 30000, // Refresh every 30 seconds
    staleTime: 0,
  });
};
