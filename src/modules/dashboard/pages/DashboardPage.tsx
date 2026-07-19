import React from 'react';
import { useTranslation } from 'react-i18next';
import Card, { CardContent, CardHeader, CardTitle } from '@/shared/components/ui/Card';
import Badge from '@/shared/components/ui/Badge';
import Button from '@/shared/components/ui/Button';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { useTaskStatistics, useOverdueTasks, useMyTasks } from '@/modules/tasks/hooks';
import { useUpcomingMeetings } from '@/modules/meetings/hooks';
import { useNotifications, useUnreadCount } from '@/modules/notifications/hooks';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/core/hooks/useAuth';
import { formatLocaleDate } from '@/core/utils/date.utils';
import { useUserStore } from '@/store/userStore';

const DashboardPage: React.FC = () => {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const { user } = useAuth();
  const activeOrganizationId = useUserStore((state) => state.activeOrganizationId);
  const { data: taskStats, isPending: isStatsLoading, error: statsError } = useTaskStatistics();
  const { data: overdueTasks, isPending: isOverdueLoading, error: overdueError } = useOverdueTasks(activeOrganizationId ?? undefined);
  const { data: myTasksResponse, isPending: isMyTasksLoading, error: myTasksError } = useMyTasks({ pageSize: 5 });
  const { data: upcomingMeetings, isLoading: isUpcomingLoading, error: meetingsError } = useUpcomingMeetings(5);
  const { data: notificationsResponse, isLoading: isNotificationsLoading, error: notificationsError } = useNotifications({ pageSize: 5 });
  const { data: unreadCountResponse } = useUnreadCount();

  const unreadCount = unreadCountResponse?.value ?? 0;
  const notifications = notificationsResponse?.value?.items ?? [];
  const myTasks = myTasksResponse?.items || [];

  const totalTasks = taskStats?.totalTasks ?? 0;
  const completedCount = taskStats?.doneCount ?? 0;
  const progressPercent = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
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

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <Button size="sm" onClick={() => navigate('/tasks/create')}>
          {t('dashboard.createTask')}
        </Button>
        <Button size="sm" variant="outline" onClick={() => navigate('/meetings/create')}>
          {t('dashboard.scheduleMeeting')}
        </Button>
        <Button size="sm" variant="outline" onClick={() => navigate('/calendar')}>
          {t('dashboard.viewCalendar')}
        </Button>
        <Button size="sm" variant="outline" onClick={() => navigate('/chat')}>
          {t('dashboard.openChat')}
        </Button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.tasks')}</CardTitle>
          </CardHeader>
          <CardContent>
            {isStatsLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ) : statsError ? (
              <div className="text-sm text-destructive">{t('dashboard.unableToLoadTaskStats')}</div>
            ) : (
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span>{t('dashboard.total')}</span>
                  <span className="font-semibold">{totalTasks}</span>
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

        {/* Task Progress */}
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.taskProgress')}</CardTitle>
          </CardHeader>
          <CardContent>
            {isStatsLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-3 w-full rounded-full" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ) : statsError ? (
              <div className="text-sm text-destructive">{t('dashboard.unableToLoadTaskStats')}</div>
            ) : (
              <div className="space-y-3">
                <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-primary h-3 rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  {t('dashboard.completedOf', { completed: completedCount, total: totalTasks })}
                </p>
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
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ) : meetingsError ? (
              <div className="text-sm text-destructive">{t('dashboard.unableToLoadMeetings')}</div>
            ) : upcomingMeetings && upcomingMeetings.length > 0 ? (
              <div className="space-y-2 text-sm">
                {upcomingMeetings.slice(0, 3).map((meeting) => (
                  <div key={meeting.id} className="flex items-center justify-between">
                    <span className="truncate">{meeting.title}</span>
                    <span className="text-muted-foreground">
                      {formatLocaleDate(meeting.startTime)}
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

      {/* Content Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* My Tasks */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t('dashboard.myTasks')}</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/tasks?assignee=me')}>
              {t('dashboard.viewAllTasks')}
            </Button>
          </CardHeader>
          <CardContent>
            {isMyTasksLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-3/5" />
              </div>
            ) : myTasksError ? (
              <div className="text-sm text-destructive">{t('dashboard.unableToLoadMyTasks')}</div>
            ) : myTasks.length > 0 ? (
              <div className="space-y-2 text-sm">
                {myTasks.slice(0, 5).map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between cursor-pointer hover:bg-accent rounded p-1 -mx-1 transition-colors"
                    onClick={() => navigate(`/tasks/${task.id}`)}
                  >
                    <span className="truncate flex-1">{task.title}</span>
                    {task.dueDate && (
                      <span className="text-xs text-muted-foreground ml-2 shrink-0">
                        {t('dashboard.dueDate', { date: formatLocaleDate(task.dueDate) })}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">{t('dashboard.noMyTasks')}</div>
            )}
          </CardContent>
        </Card>

        {/* Recent Notifications */}
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.recentNotifications')}</CardTitle>
          </CardHeader>
          <CardContent>
            {isNotificationsLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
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

        {/* Overdue Tasks */}
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.overdueTasks')}</CardTitle>
          </CardHeader>
          <CardContent>
            {isOverdueLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-3/5" />
              </div>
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

