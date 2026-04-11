import { useApiMutation } from '@/core/hooks/useApi';
import { useQueryClient } from '@tanstack/react-query';
import {
  markAsRead,
  markMultipleAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications,
} from '../api/notification.api';
import { notificationKeys } from '../api/queryKeys';
import type { MarkNotificationsReadRequest } from '../types/notification.types';

export const useNotificationMutations = () => {
  const queryClient = useQueryClient();

  const markAsReadMutation = useApiMutation({
    mutationFn: (notificationId: string) => markAsRead(notificationId),
    onSuccess: () => {
      // Invalidate queries to refetch
      queryClient.invalidateQueries({ queryKey: notificationKeys.all() });
    },
  });

  const markMultipleAsReadMutation = useApiMutation({
    mutationFn: (data: MarkNotificationsReadRequest) => markMultipleAsRead(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all() });
    },
  });

  const markAllAsReadMutation = useApiMutation({
    mutationFn: () => markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all() });
    },
  });

  const deleteNotificationMutation = useApiMutation({
    mutationFn: (notificationId: string) => deleteNotification(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all() });
    },
  });

  const clearAllMutation = useApiMutation({
    mutationFn: () => clearAllNotifications(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all() });
    },
  });

  return {
    markAsReadMutation,
    markMultipleAsReadMutation,
    markAllAsReadMutation,
    deleteNotificationMutation,
    clearAllMutation,
  };
};
