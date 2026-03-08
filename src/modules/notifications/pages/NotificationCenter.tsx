import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/ui/Button';
import { NotificationItem } from '../components/NotificationItem';
import { useNotifications } from '../hooks/useNotifications';
import { useNotificationMutations } from '../hooks/useNotificationMutations';
import { sendNotification } from '../api/notification.api';
import { useNotificationHub } from '../hooks/useNotificationHub';
import type { Notification } from '../types/notification.types';
import clsx from 'clsx';
import Modal from '@/shared/components/ui/Modal';
import Input from '@/shared/components/ui/Input';
import Select from '@/shared/components/ui/Select';
import { NotificationType, NotificationPriority } from '../types/notification.types';
import { useApiMutation } from '@/core/hooks/useApi';
import { useTranslation } from 'react-i18next';

export const NotificationCenter = () => {
  const { t } = useTranslation('common');
  const [filterRead, setFilterRead] = useState<boolean | undefined>(undefined);
  const [isSendOpen, setIsSendOpen] = useState(false);
  const [sendTitle, setSendTitle] = useState('');
  const [sendMessage, setSendMessage] = useState('');
  const [sendType, setSendType] = useState<NotificationType>(NotificationType.System);
  const [sendPriority, setSendPriority] = useState<NotificationPriority>(NotificationPriority.Normal);
  const [sendUserIds, setSendUserIds] = useState('');
  const navigate = useNavigate();


  const { data: notificationsResponse, isLoading } = useNotifications({
    isRead: filterRead,
    pageSize: 50,
  });
  const notifications = notificationsResponse?.value || [];

  const { markAllAsReadMutation, clearAllMutation, markAsReadMutation, deleteNotificationMutation } =
    useNotificationMutations();

  const sendMutation = useApiMutation<void, Error, void>({
    mutationFn: async () => {
      const userIds = sendUserIds
        .split(/[\n,;]+/)
        .map((id) => id.trim())
        .filter(Boolean);
      const response = await sendNotification({
        title: sendTitle,
        message: sendMessage,
        type: sendType,
        priority: sendPriority,
        userIds: userIds.length > 0 ? userIds : undefined,
      });
      if (!response.isSuccess) {
        throw new Error(response.error?.message || t('errors.unknown'));
      }
    },
    meta: {
      invalidateQueries: [['notifications']],
    },
  });

  // Connect to SignalR for real-time notifications
  useNotificationHub();

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const handleClearAll = () => {
    if (confirm(t('notifications.confirmClearAll'))) {
      clearAllMutation.mutate();
    }
  };

  const handleSend = async () => {
    if (!sendTitle.trim() || !sendMessage.trim()) return;
    await sendMutation.mutateAsync();
    setIsSendOpen(false);
    setSendTitle('');
    setSendMessage('');
    setSendUserIds('');
  };

  const isSendDisabled = !sendTitle.trim() || !sendMessage.trim();

  const handleNotificationClick = (notification: Notification) => {
    // Mark as read first if not already
    if (!notification.isRead) {
      markAsReadMutation.mutate(notification.id);
    }

    // Redirect if there's an action URL
    if (notification.actionUrl) {
      navigate(notification.actionUrl);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 font-medium">{t('notifications.center.loading')}</p>
      </div>
    );
  }

  return (
    <>
    <div className="relative min-h-screen bg-slate-50/50">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-[grid-slate-200/[0.04]] bg-size-[32px_32px] pointer-events-none" />

      <div className="relative max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-200">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </div>
              <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">{t('notifications.center.title')}</h1>
            </div>
            <p className="text-lg text-slate-500 font-medium">
              {t('notifications.center.subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={handleMarkAllAsRead} disabled={unreadCount === 0}>
              {t('notifications.center.markAllAsRead')}
            </Button>
            <Button variant="outline" onClick={() => setIsSendOpen(true)}>
              {t('notifications.center.sendNotification')}
            </Button>
            <Button variant="ghost" onClick={handleClearAll} className="text-red-500 hover:text-red-600 hover:bg-red-50">
              {t('notifications.center.clearHistory')}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">{t('notifications.center.inbox')}</h3>
              <nav className="space-y-1">
                {[
                  { label: t('notifications.center.allUpdates'), value: undefined, icon: '🌟' },
                  { label: t('notifications.center.unread'), value: false, icon: '🔵', count: unreadCount },
                  { label: t('notifications.center.archived'), value: true, icon: '📥' },
                ].map((item) => (
                  <button
                    key={item.label}
                    onClick={() => setFilterRead(item.value as any)}
                    className={clsx(
                      'w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group',
                      filterRead === item.value
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-indigo-600'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg group-hover:scale-110 transition-transform">{item.icon}</span>
                      <span className="font-semibold">{item.label}</span>
                    </div>
                    {item.count !== undefined && item.count > 0 && (
                      <span className={clsx(
                        'text-xs font-bold px-2 py-0.5 rounded-full',
                        filterRead === item.value ? 'bg-white/20 text-white' : 'bg-indigo-100 text-indigo-600'
                      )}>
                        {item.count}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Notifications List */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden divide-y divide-slate-100">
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
                <div className="py-24 px-8 text-center flex flex-col items-center">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{t('notifications.center.emptyTitle')}</h3>
                  <p className="text-slate-500 max-w-sm">
                    {t('notifications.center.emptyMessage')}
                  </p>
                  <Button
                    variant="outline"
                    className="mt-8"
                    onClick={() => setFilterRead(undefined)}
                  >
                    {t('notifications.center.viewArchivedInbox')}
                  </Button>
                </div>
              )}
            </div>

            {notifications.length > 0 && (
              <p className="mt-8 text-center text-sm text-slate-400 font-medium italic">
                {t('notifications.center.endOfHistory')}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>

    <Modal
      open={isSendOpen}
      onClose={() => setIsSendOpen(false)}
      title={t('notifications.sendForm.title')}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setIsSendOpen(false)}>
            {t('notifications.sendForm.cancel')}
          </Button>
          <Button onClick={handleSend} isLoading={sendMutation.isPending} disabled={isSendDisabled}>
            {t('notifications.sendForm.send')}
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">{t('notifications.sendForm.fieldTitle')}</label>
          <Input value={sendTitle} onChange={(e) => setSendTitle(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">{t('notifications.sendForm.fieldMessage')}</label>
          <Input value={sendMessage} onChange={(e) => setSendMessage(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">{t('notifications.sendForm.fieldType')}</label>
          <Select value={sendType} onChange={(e) => setSendType(Number(e.target.value) as NotificationType)}>
            <option value={NotificationType.System}>{t('notifications.types.system')}</option>
            <option value={NotificationType.TaskAssigned}>{t('notifications.types.taskAssigned')}</option>
            <option value={NotificationType.TaskUpdated}>{t('notifications.types.taskUpdated')}</option>
            <option value={NotificationType.TaskCompleted}>{t('notifications.types.taskCompleted')}</option>
            <option value={NotificationType.MeetingInvite}>{t('notifications.types.meetingInvite')}</option>
            <option value={NotificationType.MeetingReminder}>{t('notifications.types.meetingReminder')}</option>
            <option value={NotificationType.ChatMention}>{t('notifications.types.chatMention')}</option>
            <option value={NotificationType.TeamInvite}>{t('notifications.types.teamInvite')}</option>
            <option value={NotificationType.FileShared}>{t('notifications.types.fileShared')}</option>
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">{t('notifications.sendForm.fieldPriority')}</label>
          <Select value={sendPriority} onChange={(e) => setSendPriority(Number(e.target.value) as NotificationPriority)}>
            <option value={NotificationPriority.Low}>{t('notifications.priorities.low')}</option>
            <option value={NotificationPriority.Normal}>{t('notifications.priorities.normal')}</option>
            <option value={NotificationPriority.High}>{t('notifications.priorities.high')}</option>
            <option value={NotificationPriority.Urgent}>{t('notifications.priorities.urgent')}</option>
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">{t('notifications.sendForm.fieldUserIds')}</label>
          <Input
            value={sendUserIds}
            onChange={(e) => setSendUserIds(e.target.value)}
            placeholder={t('notifications.sendForm.userIdsPlaceholder')}
          />
        </div>
      </div>
    </Modal>
    </>
  );
};

