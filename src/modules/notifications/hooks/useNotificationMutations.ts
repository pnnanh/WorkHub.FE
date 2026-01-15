import { useApiMutation } from '@/core/hooks/useApi';
import { useQueryClient } from '@tanstack/react-query';
import {
  markAsRead,
  markMultipleAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications,
} from '../api/notification.api';
import type { MarkNotificationsReadRequest } from '../types/notification.types';

export const useNotificationMutations = () => {
  const queryClient = useQueryClient();

  const markAsReadMutation = useApiMutation({
    mutationFn: (notificationId: string) => markAsRead(notificationId),
    onSuccess: () => {
      // Invalidate queries to refetch
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markMultipleAsReadMutation = useApiMutation({
    mutationFn: (data: MarkNotificationsReadRequest) => markMultipleAsRead(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllAsReadMutation = useApiMutation({
    mutationFn: () => markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const deleteNotificationMutation = useApiMutation({
    mutationFn: (notificationId: string) => deleteNotification(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const clearAllMutation = useApiMutation({
    mutationFn: () => clearAllNotifications(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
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
