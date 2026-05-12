import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/ui/Button';
import { NotificationItem } from '../components/NotificationItem';
import { useNotifications } from '../hooks/useNotifications';
import { useNotificationMutations } from '../hooks/useNotificationMutations';
import { sendNotification } from '../api/notification.api';
import { useNotificationHub } from '../hooks/useNotificationHub';
import DataState from '@/shared/components/feedback/DataState';
import type { Notification } from '../types/notification.types';
import clsx from 'clsx';
import Modal from '@/shared/components/ui/Modal';
import Input from '@/shared/components/ui/Input';
import Select from '@/shared/components/ui/Select';
import { NotificationType, NotificationPriority } from '../types/notification.types';
import { ensureApiResponseSuccess, useApiMutation } from '@/core/hooks/useApi';
import type { ApiError } from '@/core/types/api.types';
import { useTranslation } from 'react-i18next';
import { useDialog } from '@/shared/components/ui';

export const NotificationCenter = () => {
  const { t } = useTranslation('common');
  const [filterRead, setFilterRead] = useState<boolean | undefined>(undefined);
  const [isSendOpen, setIsSendOpen] = useState(false);
  const [sendTitle, setSendTitle] = useState('');
  const [sendMessage, setSendMessage] = useState('');
  const [sendType, setSendType] = useState<NotificationType>(NotificationType.System);
  const [sendPriority, setSendPriority] = useState<NotificationPriority>(NotificationPriority.Medium);
  const [sendUserIds, setSendUserIds] = useState('');
  const navigate = useNavigate();
  const { confirm } = useDialog();


  const { data: notificationsResponse, isLoading, error, refetch } = useNotifications({
    isRead: filterRead,
    pageSize: 50,
  });
  const notifications = useMemo(
    () => notificationsResponse?.value?.items ?? [],
    [notificationsResponse]
  );

  const { markAllAsReadMutation, clearAllMutation, markAsReadMutation, deleteNotificationMutation } =
    useNotificationMutations();

  const sendMutation = useApiMutation<void, ApiError, void>({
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
      ensureApiResponseSuccess(response, t('errors.unknown'));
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

  const handleClearAll = async () => {
    const isConfirmed = await confirm({
      description: t('notifications.confirmClearAll'),
      confirmLabel: t('notifications.center.clearHistory'),
      variant: 'destructive',
    });

    if (isConfirmed) {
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

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const handleNotificationClick = useCallback(
    (notification: Notification) => {
      if (!notification.isRead) {
        markAsReadMutation.mutate(notification.id);
      }
      if (notification.actionUrl) {
        navigate(notification.actionUrl);
      }
    },
    [markAsReadMutation, navigate]
  );

  const handleMarkAsRead = useCallback(
    (id: string) => markAsReadMutation.mutate(id),
    [markAsReadMutation]
  );
  const handleDeleteNotification = useCallback(
    (id: string) => deleteNotificationMutation.mutate(id),
    [deleteNotificationMutation]
  );

  return (
    <DataState
      isLoading={isLoading}
      error={error}
      isEmpty={notifications.length === 0}
      onRetry={refetch}
      emptyTitle={t('notifications.center.empty', { defaultValue: 'No notifications' })}
    >
      <>
        <div className="relative min-h-screen bg-background">
      {/* Enhanced Background decoration */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-size-[32px_32px] pointer-events-none" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-4 mb-2">
              <div className="relative">
                <div className="absolute inset-0 bg-primary rounded-2xl blur-lg opacity-50 animate-pulse" />
                <div className="relative p-3 bg-primary rounded-2xl shadow-xl">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                </div>
              </div>
              <div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-foreground tracking-tight">
                  {t('notifications.center.title')}
                </h1>
                {unreadCount > 0 && (
                  <div className="mt-1 inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary text-sm font-bold rounded-full animate-pulse">
                    <span className="w-2 h-2 bg-primary rounded-full" />
                    {unreadCount} {t('notifications.center.newNotifications', { defaultValue: 'new' })}
                  </div>
                )}
              </div>
            </div>
            <p className="text-base text-muted-foreground font-medium ml-18">
              {t('notifications.center.subtitle')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            <Button 
              variant="ghost" 
              onClick={handleMarkAllAsRead} 
              disabled={unreadCount === 0}
              className="transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {t('notifications.center.markAllAsRead')}
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setIsSendOpen(true)}
              className="transition-all hover:scale-105 bg-card/50 backdrop-blur-sm hover:bg-accent border-border"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              {t('notifications.center.sendNotification')}
            </Button>
            <Button 
              variant="ghost" 
              onClick={handleClearAll} 
              className="text-destructive hover:text-destructive/90 hover:bg-destructive/10 transition-all hover:scale-105"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              {t('notifications.center.clearHistory')}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
          {/* Enhanced Sidebar Filters */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-card/80 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-border">
              <h3 className="text-xs font-extrabold text-muted-foreground uppercase tracking-[0.15em] mb-5 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                {t('notifications.center.inbox')}
              </h3>
              <nav className="space-y-2">
                {[
                  { label: t('notifications.center.allUpdates'), value: undefined, icon: '✨', gradient: 'from-chart-2 to-chart-3' },
                  { label: t('notifications.center.unread'), value: false, icon: '📬', count: unreadCount, gradient: 'from-primary to-secondary' },
                  { label: t('notifications.center.archived'), value: true, icon: '📦', gradient: 'from-muted to-muted-foreground' },
                ].map((item) => (
                  <button
                    key={item.label}
                    onClick={() => setFilterRead(item.value as boolean | undefined)}
                    className={clsx(
                      'w-full flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all duration-300 group relative overflow-hidden',
                      filterRead === item.value
                        ? 'bg-linear-to-r shadow-lg scale-[1.02] text-primary-foreground ' + item.gradient
                        : 'text-foreground hover:bg-accent hover:text-accent-foreground hover:scale-[1.02]'
                    )}
                  >
                    {filterRead === item.value && (
                      <div className="absolute inset-0 bg-card/20 animate-pulse" />
                    )}
                    <div className="flex items-center gap-3 relative z-10">
                      <span className="text-xl group-hover:scale-125 group-hover:rotate-12 transition-all duration-300">{item.icon}</span>
                      <span className="font-bold text-sm">{item.label}</span>
                    </div>
                    {item.count !== undefined && item.count > 0 && (
                      <span className={clsx(
                        'text-xs font-extrabold px-2.5 py-1 rounded-full shadow-sm relative z-10 transition-all duration-300',
                        filterRead === item.value 
                          ? 'bg-primary-foreground/30 text-primary-foreground backdrop-blur-sm' 
                          : 'bg-primary/10 text-primary group-hover:bg-primary/20'
                      )}>
                        {item.count}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </div>

            {/* Stats Card */}
            <div className="bg-primary rounded-3xl p-6 shadow-xl text-primary-foreground">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-primary-foreground/20 rounded-xl backdrop-blur-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h3 className="font-bold text-sm uppercase tracking-wider">{t('notifications.center.stats', { defaultValue: 'Stats' })}</h3>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-primary-foreground/80 text-sm">{t('notifications.center.total', { defaultValue: 'Total' })}</span>
                  <span className="text-2xl font-extrabold">{notifications.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-primary-foreground/80 text-sm">{t('notifications.center.unread', { defaultValue: 'Unread' })}</span>
                  <span className="text-2xl font-extrabold">{unreadCount}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Notifications List */}
          <div className="lg:col-span-3">
            <div className="bg-card/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-border overflow-hidden">
              {notifications && notifications.length > 0 ? (
                <div className="divide-y divide-border/50">
                  {notifications.map((notification: Notification, index: number) => (
                    <div 
                      key={notification.id}
                      className="animate-in fade-in slide-in-from-bottom-4"
                      style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'backwards' }}
                    >
                      <NotificationItem
                        notification={notification}
                        onMarkAsRead={handleMarkAsRead}
                        onDelete={handleDeleteNotification}
                        onClick={handleNotificationClick}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-32 px-8 text-center flex flex-col items-center animate-in fade-in zoom-in-95 duration-500">
                  <div className="relative mb-8">
                    <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl opacity-30 animate-pulse" />
                    <div className="relative w-24 h-24 bg-muted rounded-3xl flex items-center justify-center shadow-xl">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="text-2xl font-extrabold text-foreground mb-3">
                    {t('notifications.center.emptyTitle')}
                  </h3>
                  <p className="text-muted-foreground max-w-md text-base leading-relaxed mb-8">
                    {t('notifications.center.emptyMessage')}
                  </p>
                  <Button
                    variant="outline"
                    className="shadow-lg hover:shadow-xl transition-all hover:scale-105 bg-accent border-border"
                    onClick={() => setFilterRead(undefined)}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    {t('notifications.center.viewArchivedInbox')}
                  </Button>
                </div>
              )}
            </div>

            {notifications.length > 0 && (
              <div className="mt-8 text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-card/60 backdrop-blur-sm rounded-full border border-border shadow-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <p className="text-sm text-muted-foreground font-medium">
                    {t('notifications.center.endOfHistory')}
                  </p>
                </div>
              </div>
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
        <div className="flex justify-end gap-3">
          <Button 
            variant="secondary" 
            onClick={() => setIsSendOpen(false)}
            className="transition-all hover:scale-105"
          >
            {t('notifications.sendForm.cancel')}
          </Button>
          <Button 
            onClick={handleSend} 
            isLoading={sendMutation.isPending} 
            disabled={isSendDisabled}
            className="bg-primary hover:bg-primary/90 transition-all hover:scale-105 shadow-lg"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
            {t('notifications.sendForm.send')}
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="group">
          <label className="mb-2 block text-sm font-bold text-foreground items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            {t('notifications.sendForm.fieldTitle')}
          </label>
          <Input 
            value={sendTitle} 
            onChange={(e) => setSendTitle(e.target.value)} 
            className="transition-all focus:scale-[1.02]"
          />
        </div>
        <div className="group">
          <label className="mb-2 block text-sm font-bold text-foreground items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            {t('notifications.sendForm.fieldMessage')}
          </label>
          <Input 
            value={sendMessage} 
            onChange={(e) => setSendMessage(e.target.value)} 
            className="transition-all focus:scale-[1.02]"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="group">
            <label className="mb-2 block text-sm font-bold text-foreground items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
              </svg>
              {t('notifications.sendForm.fieldType')}
            </label>
            <Select 
              value={sendType} 
              onChange={(e) => setSendType(Number(e.target.value) as NotificationType)}
              className="transition-all focus:scale-[1.02]"
            >
              <option value={NotificationType.System}>{t('notifications.types.system')}</option>
              <option value={NotificationType.TaskAssigned}>{t('notifications.types.taskAssigned')}</option>
              <option value={NotificationType.TaskStatusChanged}>{t('notifications.types.taskStatusChanged')}</option>
              <option value={NotificationType.TaskCommentAdded}>{t('notifications.types.taskCommentAdded')}</option>
              <option value={NotificationType.MeetingScheduled}>{t('notifications.types.meetingScheduled')}</option>
              <option value={NotificationType.MeetingRescheduled}>{t('notifications.types.meetingRescheduled')}</option>
              <option value={NotificationType.MeetingReminder}>{t('notifications.types.meetingReminder')}</option>
              <option value={NotificationType.MeetingStarted}>{t('notifications.types.meetingStarted')}</option>
              <option value={NotificationType.TeamInvitation}>{t('notifications.types.teamInvitation')}</option>
              <option value={NotificationType.OrganizationInvitation}>{t('notifications.types.organizationInvitation')}</option>
              <option value={NotificationType.Mention}>{t('notifications.types.mention')}</option>
              <option value={NotificationType.MessageReceived}>{t('notifications.types.messageReceived')}</option>
              <option value={NotificationType.FileUploaded}>{t('notifications.types.fileUploaded')}</option>
            </Select>
          </div>
          <div className="group">
            <label className="mb-2 block text-sm font-bold text-foreground items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              {t('notifications.sendForm.fieldPriority')}
            </label>
            <Select 
              value={sendPriority} 
              onChange={(e) => setSendPriority(Number(e.target.value) as NotificationPriority)}
              className="transition-all focus:scale-[1.02]"
            >
              <option value={NotificationPriority.Low}>{t('notifications.priorities.low')}</option>
              <option value={NotificationPriority.Medium}>{t('notifications.priorities.medium')}</option>
              <option value={NotificationPriority.High}>{t('notifications.priorities.high')}</option>
              <option value={NotificationPriority.Urgent}>{t('notifications.priorities.urgent')}</option>
            </Select>
          </div>
        </div>
        <div className="group">
          <label className="mb-2 block text-sm font-bold text-foreground items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            {t('notifications.sendForm.fieldUserIds')}
          </label>
          <Input
            value={sendUserIds}
            onChange={(e) => setSendUserIds(e.target.value)}
            placeholder={t('notifications.sendForm.userIdsPlaceholder')}
            className="transition-all focus:scale-[1.02]"
          />
          <p className="mt-2 text-xs text-muted-foreground flex items-start gap-1.5">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{t('notifications.sendForm.userIdsHelp', { defaultValue: 'Separate multiple IDs with commas, semicolons, or new lines. Leave empty to send to all users.' })}</span>
          </p>
        </div>
      </div>
    </Modal>
      </>
    </DataState>
  );
};


