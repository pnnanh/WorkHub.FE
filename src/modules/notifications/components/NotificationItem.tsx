import { useTranslation } from 'react-i18next';
import type { Notification, NotificationType, NotificationPriority } from '../types/notification.types';
import clsx from 'clsx';
import { formatLocaleDate } from '@/core/utils/date.utils';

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
  const { t } = useTranslation('common');

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case 0: // System
        return (
          <div className="p-2 bg-muted text-muted-foreground rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
        );
      case 1: // TaskAssigned
      case 2: // TaskUpdated
      case 3: // TaskCompleted
        return (
          <div className="p-2 bg-primary/10 text-primary rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
        );
      case 4: // MeetingInvite
      case 5: // MeetingReminder
        return (
          <div className="p-2 bg-accent text-accent-foreground rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        );
      case 6: // ChatMention
        return (
          <div className="p-2 bg-secondary/20 text-secondary rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.206" />
            </svg>
          </div>
        );
      default:
        return (
          <div className="p-2 bg-primary/10 text-primary rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </div>
        );
    }
  };

  const getPriorityClasses = (priority: NotificationPriority) => {
    switch (priority) {
      case 3: return 'border-destructive bg-destructive/10'; // Urgent
      case 2: return 'border-accent bg-accent/30'; // High
      case 1: return 'border-primary bg-primary/10'; // Normal
      case 0: return 'border-border bg-card'; // Low
      default: return 'border-border bg-card';
    }
  };

  const getUnreadDotClass = (priority: NotificationPriority) => {
    switch (priority) {
      case 3:
        return 'bg-destructive shadow-destructive/30';
      case 2:
        return 'bg-accent-foreground shadow-accent/40';
      default:
        return 'bg-primary shadow-primary/20';
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) return t('time.now');
    if (diff < 3600000) return t('time.minutesAgo', { count: Math.floor(diff / 60000) });
    if (diff < 86400000) return t('time.hoursAgo', { count: Math.floor(diff / 3600000) });
    return formatLocaleDate(dateStr);
  };

  return (
    <div
      className={clsx(
        'group relative p-5 border-l-4 transition-all duration-200 cursor-pointer overflow-hidden',
        getPriorityClasses(notification.priority),
        notification.isRead ? 'opacity-80 grayscale-[0.3]' : 'shadow-sm z-10'
      )}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.(notification); }
      }}
      aria-label={`${notification.title}${!notification.isRead ? ' — unread' : ''}`}
      onClick={() => onClick?.(notification)}
    >
      <div className="flex items-start gap-4">
        <div className="shrink-0 mt-1">
          {getIcon(notification.type)}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className={clsx(
                'text-sm font-bold tracking-tight',
                notification.isRead ? 'text-muted-foreground' : 'text-foreground'
              )}>
                {notification.title}
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5 font-medium">
                {formatTime(notification.createdAt)}
              </p>
            </div>
            {!notification.isRead && (
              <span className={clsx(
                'w-2.5 h-2.5 rounded-full shrink-0 mt-1 shadow-sm animate-pulse',
                getUnreadDotClass(notification.priority)
              )} />
            )}
          </div>

          <p className="text-sm text-muted-foreground mt-2 leading-relaxed line-clamp-2">
            {notification.message}
          </p>

          <div className="flex items-center gap-4 mt-4 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
            {!notification.isRead && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onMarkAsRead?.(notification.id);
                }}
                className="text-xs font-bold text-primary hover:text-primary flex items-center gap-1"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
                {t('common.markAsRead')}
              </button>
            )}

            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.(notification.id);
              }}
              className="text-xs font-bold text-destructive hover:text-destructive/90 flex items-center gap-1"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
              </svg>
              {t('common.delete')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


