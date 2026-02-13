import React from 'react';
import Card, { CardContent, CardHeader, CardTitle } from '@/shared/components/ui/Card';
import Badge from '@/shared/components/ui/Badge';
import Button from '@/shared/components/ui/Button';
import { useTaskStatistics, useOverdueTasks } from '@/modules/tasks/hooks';
import { useUpcomingMeetings } from '@/modules/meetings/hooks';
import { useNotifications, useUnreadCount } from '@/modules/notifications/hooks';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/core/hooks/useAuth';

const DashboardPage: React.FC = () => {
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
          <h1 className="text-3xl font-bold text-slate-900">
            Welcome back{user?.firstName ? `, ${user.firstName}` : ''}!
          </h1>
          <p className="text-slate-500">Overview of your work and recent activity</p>
        </div>
        <Button variant="outline" onClick={() => navigate('/tasks')}>
          View Tasks
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            {isStatsLoading ? (
              <div className="text-sm text-slate-500">Loading...</div>
            ) : statsError ? (
              <div className="text-sm text-rose-500">Unable to load task statistics</div>
            ) : (
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span>Total</span>
                  <span className="font-semibold">{taskStats?.totalTasks ?? 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>In Progress</span>
                  <span className="font-semibold">{taskStats?.inProgressCount ?? 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Overdue</span>
                  <span className="font-semibold text-rose-600">{taskStats?.overdueCount ?? 0}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming Meetings</CardTitle>
          </CardHeader>
          <CardContent>
            {isUpcomingLoading ? (
              <div className="text-sm text-slate-500">Loading...</div>
            ) : meetingsError ? (
              <div className="text-sm text-rose-500">Unable to load meetings</div>
            ) : upcomingMeetings && upcomingMeetings.length > 0 ? (
              <div className="space-y-2 text-sm">
                {upcomingMeetings.slice(0, 3).map((meeting) => (
                  <div key={meeting.id} className="flex items-center justify-between">
                    <span className="truncate">{meeting.title}</span>
                    <span className="text-slate-500">
                      {new Date(meeting.startTime).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-slate-500">No upcoming meetings</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Unread</span>
              <Badge variant={unreadCount > 0 ? 'warning' : 'default'}>{unreadCount}</Badge>
            </div>
            <div className="mt-3">
              <Button variant="outline" size="sm" onClick={() => navigate('/notifications')}>
                Open Inbox
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            {isNotificationsLoading ? (
              <div className="text-sm text-slate-500">Loading...</div>
            ) : notificationsError ? (
              <div className="text-sm text-rose-500">Unable to load notifications</div>
            ) : notifications.length > 0 ? (
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <div key={notification.id} className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div>
                      <div className="text-sm font-medium text-slate-900">{notification.title}</div>
                      <div className="text-xs text-slate-500">{notification.message}</div>
                    </div>
                    {!notification.isRead && (
                      <Badge variant="info">New</Badge>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-slate-500">No notifications</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Overdue Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            {isOverdueLoading ? (
              <div className="text-sm text-slate-500">Loading...</div>
            ) : overdueError ? (
              <div className="text-sm text-rose-500">Unable to load overdue tasks</div>
            ) : overdueTasks && overdueTasks.length > 0 ? (
              <div className="space-y-2 text-sm">
                {overdueTasks.slice(0, 5).map((task) => (
                  <div key={task.id} className="flex items-center justify-between">
                    <span className="truncate">{task.title}</span>
                    <span className="text-rose-600">Overdue</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-slate-500">No overdue tasks</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;
