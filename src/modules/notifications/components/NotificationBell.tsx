import { useState, useRef, useEffect } from 'react';
import { Badge } from '@/shared/components/ui/Badge';
import { NotificationItem } from './NotificationItem';
import { useNotifications, useUnreadCount } from '../hooks/useNotifications';
import { useNotificationMutations } from '../hooks/useNotificationMutations';
import { useNavigate } from 'react-router-dom';
import type { Notification } from '../types/notification.types';

export const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Fetch unread count
  const { data: unreadCount } = useUnreadCount();

  // Fetch recent notifications
  const { data: notificationsResponse } = useNotifications({
    pageSize: 10,
  });
  const notifications = notificationsResponse?.value || [];

  const { markAsReadMutation, deleteNotificationMutation } = useNotificationMutations();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsReadMutation.mutate(notification.id);
    }

    if (notification.actionUrl) {
      navigate(notification.actionUrl);
    }

    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
        aria-label="Notifications"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <span className="text-2xl" aria-hidden="true">🔔</span>
        {unreadCount?.value && unreadCount.value > 0 && (
          <Badge
            color="red"
            className="absolute -top-1 -right-1 min-w-[20px] h-5 flex items-center justify-center text-xs"
            aria-label={`${unreadCount.value} unread notifications`}
          >
            {unreadCount.value > 99 ? '99+' : unreadCount.value}
          </Badge>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div className="p-4 border-b flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Notifications</h3>
            <button
              onClick={() => navigate('/notifications')}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              View all
            </button>
          </div>

          <div className="max-h-[400px] overflow-y-auto">
            {notifications && notifications.length > 0 ? (
              notifications.map((notification: Notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onMarkAsRead={(id) => markAsReadMutation.mutate(id)}
                  onDelete={(id) => deleteNotificationMutation.mutate(id)}
                  onClick={handleNotificationClick}
                />
              ))
            ) : (
              <div className="p-8 text-center text-gray-500">
                No notifications
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
