import { useState, useEffect } from 'react';
import { notificationHub } from '../signalr/notification.hub';
import type { Notification } from '../types/notification.types';
import { useQueryClient } from '@tanstack/react-query';
import { notificationKeys } from '../api/queryKeys';
import { useUserStore } from '@/store/userStore';

export const useNotificationHub = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [latestNotification, setLatestNotification] = useState<Notification | null>(null);
  const queryClient = useQueryClient();
  const userId = useUserStore((state) => state.profile?.id);

  useEffect(() => {
    if (!userId) return;

    const startConnection = async () => {
      try {
        notificationHub.setCallbacks({
          onReceiveNotification: (notification) => {
            setLatestNotification(notification);
            // Invalidate queries to refetch notifications
            queryClient.invalidateQueries({ queryKey: notificationKeys.all() });
          },
          onNotificationRead: () => {
            // Invalidate queries to refetch
            queryClient.invalidateQueries({ queryKey: notificationKeys.all() });
          },
          onNotificationsCleared: () => {
            queryClient.invalidateQueries({ queryKey: notificationKeys.all() });
          },
        });

        await notificationHub.start(userId);
        setIsConnected(true);
      } catch (error) {
        console.error('Failed to connect to notification hub:', error);
        setIsConnected(false);
      }
    };

    startConnection();

    return () => {
      notificationHub.stop().catch(console.error);
      setIsConnected(false);
    };
  }, [queryClient, userId]);

  return {
    isConnected,
    latestNotification,
  };
};
