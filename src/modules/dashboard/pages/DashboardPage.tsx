import React from 'react';
import { useTranslation } from 'react-i18next';
import Card, { CardContent, CardHeader, CardTitle } from '@/shared/components/ui/Card';
import Badge from '@/shared/components/ui/Badge';
import Button from '@/shared/components/ui/Button';
import { useTaskStatistics, useOverdueTasks } from '@/modules/tasks/hooks';
import { useUpcomingMeetings } from '@/modules/meetings/hooks';
import { useNotifications, useUnreadCount } from '@/modules/notifications/hooks';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/core/hooks/useAuth';

const DashboardPage: React.FC = () => {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: taskStats, isPending: isStatsLoading, error: statsError } = useTaskStatistics();
  const { data: overdueTasks, isPending: isOverdueLoading, error: overdueError } = useOverdueTasks();
  const { data: upcomingMeetings, isLoading: isUpcomingLoading, error: meetingsError } = useUpcomingMeetings(5);
  const { data: notificationsResponse, isLoading: isNotificationsLoading, error: notificationsError } = useNotifications({ pageSize: 5 });
  const { data: unreadCountResponse } = useUnreadCount();

  const unreadCount = unreadCountResponse?.value ?? 0;
  const notifications = notificationsResponse?.value || [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {t('dashboard.welcomeBack', { name: user?.firstName ? `, ${user.firstName}` : '' })}
          </h1>
          <p className="text-muted-foreground">{t('dashboard.overview')}</p>
        </div>
        <Button variant="outline" onClick={() => navigate('/tasks')}>
          {t('dashboard.viewTasks')}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.tasks')}</CardTitle>
          </CardHeader>
          <CardContent>
            {isStatsLoading ? (
              <div className="text-sm text-muted-foreground">{t('common.loading')}</div>
            ) : statsError ? (
              <div className="text-sm text-destructive">{t('dashboard.unableToLoadTaskStats')}</div>
            ) : (
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span>{t('dashboard.total')}</span>
                  <span className="font-semibold">{taskStats?.totalTasks ?? 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>{t('dashboard.inProgress')}</span>
                  <span className="font-semibold">{taskStats?.inProgressCount ?? 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>{t('dashboard.overdue')}</span>
                  <span className="font-semibold text-destructive">{taskStats?.overdueCount ?? 0}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.upcomingMeetings')}</CardTitle>
          </CardHeader>
          <CardContent>
            {isUpcomingLoading ? (
              <div className="text-sm text-muted-foreground">{t('common.loading')}</div>
            ) : meetingsError ? (
              <div className="text-sm text-destructive">{t('dashboard.unableToLoadMeetings')}</div>
            ) : upcomingMeetings && upcomingMeetings.length > 0 ? (
              <div className="space-y-2 text-sm">
                {upcomingMeetings.slice(0, 3).map((meeting) => (
                  <div key={meeting.id} className="flex items-center justify-between">
                    <span className="truncate">{meeting.title}</span>
                    <span className="text-muted-foreground">
                      {new Date(meeting.startTime).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">{t('dashboard.noUpcomingMeetings')}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.notifications')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{t('dashboard.unread')}</span>
              <Badge variant={unreadCount > 0 ? 'warning' : 'default'}>{unreadCount}</Badge>
            </div>
            <div className="mt-3">
              <Button variant="outline" size="sm" onClick={() => navigate('/notifications')}>
                {t('dashboard.openInbox')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t('dashboard.recentNotifications')}</CardTitle>
          </CardHeader>
          <CardContent>
            {isNotificationsLoading ? (
              <div className="text-sm text-muted-foreground">{t('common.loading')}</div>
            ) : notificationsError ? (
              <div className="text-sm text-destructive">{t('dashboard.unableToLoadNotifications')}</div>
            ) : notifications.length > 0 ? (
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <div key={notification.id} className="flex items-center justify-between border-b border-border pb-2">
                    <div>
                      <div className="text-sm font-medium text-foreground">{notification.title}</div>
                      <div className="text-xs text-muted-foreground">{notification.message}</div>
                    </div>
                    {!notification.isRead && (
                      <Badge variant="info">{t('dashboard.new')}</Badge>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">{t('dashboard.noNotifications')}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.overdueTasks')}</CardTitle>
          </CardHeader>
          <CardContent>
            {isOverdueLoading ? (
              <div className="text-sm text-muted-foreground">{t('common.loading')}</div>
            ) : overdueError ? (
              <div className="text-sm text-destructive">{t('dashboard.unableToLoadOverdueTasks')}</div>
            ) : overdueTasks && overdueTasks.length > 0 ? (
              <div className="space-y-2 text-sm">
                {overdueTasks.slice(0, 5).map((task) => (
                  <div key={task.id} className="flex items-center justify-between">
                    <span className="truncate">{task.title}</span>
                    <span className="text-destructive">{t('dashboard.overdue')}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">{t('dashboard.noOverdueTasks')}</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;

