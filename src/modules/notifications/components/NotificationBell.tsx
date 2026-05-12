import { useState, useRef, useEffect } from 'react'
import { Badge } from '@/shared/components/ui/Badge'
import { NotificationItem } from './NotificationItem'
import { useNotifications, useUnreadCount } from '../hooks/useNotifications'
import { useNotificationMutations } from '../hooks/useNotificationMutations'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { Notification } from '../types/notification.types'

export const NotificationBell = () => {
  const { t } = useTranslation('common')
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  // Fetch unread count
  const { data: unreadCount } = useUnreadCount()

  // Fetch recent notifications
  const { data: notificationsResponse } = useNotifications({
    pageSize: 10,
  })
  const notifications = notificationsResponse?.value?.items ?? []

  const { markAsReadMutation, deleteNotificationMutation } = useNotificationMutations()

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsReadMutation.mutate(notification.id)
    }

    if (notification.actionUrl) {
      navigate(notification.actionUrl)
    }

    setIsOpen(false)
  }

  return (
    <div className="relative isolate" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative h-10 w-10 flex items-center justify-center rounded-lg border border-border bg-(--background-solid) text-foreground transition-all duration-200 hover:bg-primary hover:text-primary-foreground hover:border-primary"
        aria-label={t('notifications.title')}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <span className="text-xl" aria-hidden="true">
          🔔
        </span>
        {unreadCount?.value && unreadCount.value > 0 && (
          <Badge
            color="red"
            className="absolute -top-1 -right-1 min-w-5 h-5 flex items-center justify-center text-xs"
            aria-label={t('notifications.unreadCount', { count: unreadCount.value })}
          >
            {unreadCount.value > 99 ? '99+' : unreadCount.value}
          </Badge>
        )}
      </button>

      {isOpen && (
        <div
          className="absolute right-0 mt-2 w-96 bg-(--popover-solid) text-popover-foreground rounded-lg shadow-md border border-border overflow-hidden"
          style={{ zIndex: 1100 }}
        >
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="font-semibold text-foreground">{t('notifications.title')}</h3>
            <button
              onClick={() => navigate('/notifications')}
              className="text-sm text-primary hover:opacity-80"
            >
              {t('notifications.viewAll')}
            </button>
          </div>

          <div className="max-h-100 overflow-y-auto">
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
              <div className="p-8 text-center text-muted-foreground">
                {t('notifications.empty')}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

