import type { GetNotificationsParams } from '../types/notification.types';

export const notificationKeys = {
  all: () => ['notifications'] as const,
  list: (params?: GetNotificationsParams) => ['notifications', 'list', params ?? null] as const,
  unreadCount: () => ['notifications', 'unread-count'] as const,
  settings: (userId?: string) => ['notifications', 'settings', userId ?? null] as const,
  statistics: () => ['notifications', 'statistics'] as const,
};
