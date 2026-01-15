import { useState } from 'react';
import { Button } from '@/shared/components/ui/Button';
import { NotificationItem } from '../components/NotificationItem';
import { useNotifications } from '../hooks/useNotifications';
import { useNotificationMutations } from '../hooks/useNotificationMutations';
import { useNotificationHub } from '../hooks/useNotificationHub';
import { NotificationType } from '../types/notification.types';
import type { Notification } from '../types/notification.types';

export const NotificationCenter = () => {
  const [filterRead, setFilterRead] = useState<boolean | undefined>(undefined);
  const [_filterType, _setFilterType] = useState<NotificationType | undefined>(undefined);

  const { data: notificationsResponse, isLoading } = useNotifications({
    isRead: filterRead,
    pageSize: 50,
  });
  const notifications = notificationsResponse?.value || [];

  const { markAllAsReadMutation, clearAllMutation, markAsReadMutation, deleteNotificationMutation } =
    useNotificationMutations();

  // Connect to SignalR for real-time notifications
  useNotificationHub();

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const handleClearAll = () => {
    if (confirm('Are you sure you want to clear all notifications?')) {
      clearAllMutation.mutate();
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Loading notifications...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Notification Center</h1>

        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex gap-2">
            <Button
              variant={filterRead === undefined ? 'primary' : 'outline'}
              onClick={() => setFilterRead(undefined)}
            >
              All
            </Button>
            <Button
              variant={filterRead === false ? 'primary' : 'outline'}
              onClick={() => setFilterRead(false)}
            >
              Unread
            </Button>
            <Button
              variant={filterRead === true ? 'primary' : 'outline'}
              onClick={() => setFilterRead(true)}
            >
              Read
            </Button>
          </div>

          <div className="flex-1" />

          <Button variant="outline" onClick={handleMarkAllAsRead}>
            Mark all as read
          </Button>
          <Button variant="outline" onClick={handleClearAll}>
            Clear all
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow border border-gray-200 divide-y">
        {notifications && notifications.length > 0 ? (
          notifications.map((notification: Notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onMarkAsRead={(id) => markAsReadMutation.mutate(id)}
              onDelete={(id) => deleteNotificationMutation.mutate(id)}
            />
          ))
        ) : (
          <div className="p-12 text-center text-gray-500">
            <span className="text-4xl mb-4 block">🔔</span>
            <p className="text-lg">No notifications found</p>
          </div>
        )}
      </div>
    </div>
  );
};
