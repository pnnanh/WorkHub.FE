import { http, HttpResponse } from 'msw';
import type { ApiResponse, PaginatedResponse } from '@/core/types/api.types';
import type { Notification } from '@/modules/notifications/types/notification.types';
import { NotificationType, NotificationPriority } from '@/modules/notifications/types/notification.types';

const mockNotifications: Notification[] = [
  {
    id: 'notif-1',
    userId: 'user-1',
    type: NotificationType.TaskAssigned,
    priority: NotificationPriority.High,
    title: 'New task assigned',
    message: 'You have been assigned to "Update documentation"',
    isRead: false,
    createdAt: '2026-01-16T09:00:00Z',
    actionUrl: '/tasks/task-123',
  },
  {
    id: 'notif-2',
    userId: 'user-1',
    type: NotificationType.MeetingReminder,
    priority: NotificationPriority.Normal,
    title: 'Meeting in 15 minutes',
    message: 'Team standup starts at 10:00 AM',
    isRead: true,
    createdAt: '2026-01-16T08:45:00Z',
    readAt: '2026-01-16T08:46:00Z',
    actionUrl: '/meetings/meet-456',
  },
];

export const notificationHandlers = [
  // Get notifications list
  http.get('http://localhost:5188/api/v1/notifications', () => {
    const response: ApiResponse<PaginatedResponse<Notification>> = {
      isSuccess: true,
      value: {
        items: mockNotifications,
        totalCount: mockNotifications.length,
        pageNumber: 1,
        pageSize: 50,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false
      },
      isFailure: false,
      error: null
    };
    return HttpResponse.json(response);
  }),

  // Mark notification as read
  http.put('http://localhost:5188/api/v1/notifications/:id/read', () => {
    const response: ApiResponse<void> = {
      isSuccess: true,
      value: null,
      isFailure: false,
      error: null
    };
    return HttpResponse.json(response);
  }),

  // Mark all as read
  http.put('http://localhost:5188/api/v1/notifications/mark-all-read', () => {
    const response: ApiResponse<void> = {
      isSuccess: true,
      value: null,
      isFailure: false,
      error: null
    };
    return HttpResponse.json(response);
  }),

  // Delete notification
  http.delete('http://localhost:5188/api/v1/notifications/:id', () => {
    const response: ApiResponse<void> = {
      isSuccess: true,
      value: null,
      isFailure: false,
      error: null
    };
    return HttpResponse.json(response);
  }),

  // Clear all notifications
  http.delete('http://localhost:5188/api/v1/notifications', () => {
    const response: ApiResponse<void> = {
      isSuccess: true,
      value: null,
      isFailure: false,
      error: null
    };
    return HttpResponse.json(response);
  }),

  // Get unread count
  http.get('http://localhost:5188/api/v1/notifications/unread/count', () => {
    const unreadCount = mockNotifications.filter((n) => !n.isRead).length;
    const response: ApiResponse<{ count: number }> = {
      isSuccess: true,
      value: { count: unreadCount },
      isFailure: false,
      error: null
    };
    return HttpResponse.json(response);
  }),
];
