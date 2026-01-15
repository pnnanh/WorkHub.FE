import type { Notification, NotificationType, NotificationPriority } from '../types/notification.types';

interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead?: (id: string) => void;
  onDelete?: (id: string) => void;
  onClick?: (notification: Notification) => void;
}

export const NotificationItem = ({
  notification,
  onMarkAsRead,
  onDelete,
  onClick,
}: NotificationItemProps) => {
  const getIcon = (type: NotificationType) => {
    switch (type) {
      case 0: return '🔔'; // System
      case 1: return '📋'; // TaskAssigned
      case 2: return '✏️'; // TaskUpdated
      case 3: return '✅'; // TaskCompleted
      case 4: return '📅'; // MeetingInvite
      case 5: return '⏰'; // MeetingReminder
      case 6: return '💬'; // ChatMention
      case 7: return '👥'; // TeamInvite
      case 8: return '📁'; // FileShared
      default: return '🔔';
    }
  };

  const getPriorityColor = (priority: NotificationPriority) => {
    switch (priority) {
      case 3: return 'bg-red-100 border-red-500'; // Urgent
      case 2: return 'bg-orange-100 border-orange-500'; // High
      case 1: return 'bg-blue-100 border-blue-500'; // Normal
      case 0: return 'bg-gray-100 border-gray-300'; // Low
      default: return 'bg-gray-100 border-gray-300';
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div
      className={`p-4 border-l-4 ${getPriorityColor(notification.priority)} ${
        notification.isRead ? 'bg-white' : 'bg-blue-50'
      } hover:bg-gray-50 cursor-pointer transition-colors`}
      onClick={() => onClick?.(notification)}
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl">{getIcon(notification.type)}</span>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className={`text-sm font-medium ${notification.isRead ? 'text-gray-700' : 'text-gray-900'}`}>
              {notification.title}
            </h4>
            {!notification.isRead && (
              <span className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0 mt-1" />
            )}
          </div>
          
          <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
          
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs text-gray-500">
              {formatTime(notification.createdAt)}
            </span>
            
            {!notification.isRead && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onMarkAsRead?.(notification.id);
                }}
                className="text-xs text-blue-600 hover:text-blue-800"
              >
                Mark as read
              </button>
            )}
            
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.(notification.id);
              }}
              className="text-xs text-red-600 hover:text-red-800"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
