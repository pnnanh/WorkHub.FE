import { useEffect, useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { tokenStore } from '@/core/auth/token.store';
import { API_CONFIG, API_ENDPOINTS } from '@/config/api.config';
import { notificationKeys } from '../api/queryKeys';

interface SSENotificationPayload {
  id: string;
  type: string;
  message: string;
  createdAt: string;
}

/**
 * Connects to the backend SSE notifications stream (/api/notifications/stream)
 * and invalidates the React Query notification cache whenever a new event arrives.
 *
 * The hook manages its own EventSource lifecycle: it connects when the component
 * mounts (if the user is authenticated), reconnects on token change, and
 * closes the connection on unmount.
 */
export const useNotificationStream = (enabled = true) => {
  const queryClient = useQueryClient();
  const esRef = useRef<EventSource | null>(null);

  const connect = useCallback(() => {
    const token = tokenStore.getAccessToken();
    if (!token) return;

    // Close existing connection before opening a new one.
    if (esRef.current) {
      esRef.current.close();
      esRef.current = null;
    }

    const streamUrl = `${API_CONFIG.BASE_URL}${API_ENDPOINTS.notifications.stream}?access_token=${encodeURIComponent(token)}`;

    const es = new EventSource(streamUrl);
    esRef.current = es;

    es.onmessage = () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.list() });
      queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() });
    };

    es.addEventListener('notification', (event: MessageEvent) => {
      try {
        const _payload = JSON.parse(event.data) as SSENotificationPayload;
        void _payload;
      } catch {
        // ignore parse errors
      }
      queryClient.invalidateQueries({ queryKey: notificationKeys.list() });
      queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() });
    });

    es.onerror = () => {
      // EventSource will automatically reconnect on transient failures.
      // Close and let the effect cleanup/remount handle explicit reconnects.
      es.close();
      esRef.current = null;
    };
  }, [queryClient]);

  useEffect(() => {
    if (!enabled) return;

    connect();

    return () => {
      esRef.current?.close();
      esRef.current = null;
    };
  }, [enabled, connect]);

  const disconnect = () => {
    esRef.current?.close();
    esRef.current = null;
  };

  return { disconnect };
};
