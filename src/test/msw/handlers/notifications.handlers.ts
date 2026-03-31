import { http, HttpResponse } from 'msw';
import type { ApiResponse } from '@/core/types/api.types';
import type { Notification } from '@/modules/notifications/types/notification.types';
import { NotificationType, NotificationPriority } from '@/modules/notifications/types/notification.types';
import { API_PREFIX } from '../constants';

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
  http.get(`${API_PREFIX}/notifications`, () => {
    const response: ApiResponse<Notification[]> = {
      isSuccess: true,
      value: mockNotifications,
      isFailure: false,
      error: null
    };
    return HttpResponse.json(response);
  }),

  // Mark notification as read
  http.put(`${API_PREFIX}/notifications/:id/read`, () => {
    const response: ApiResponse<void> = {
      isSuccess: true,
      value: null,
      isFailure: false,
      error: null
    };
    return HttpResponse.json(response);
  }),

  // Mark all as read
  http.put(`${API_PREFIX}/notifications/read-all`, () => {
    const response: ApiResponse<void> = {
      isSuccess: true,
      value: null,
      isFailure: false,
      error: null
    };
    return HttpResponse.json(response);
  }),

  // Mark multiple as read
  http.put(`${API_PREFIX}/notifications/read`, () => {
    const response: ApiResponse<void> = {
      isSuccess: true,
      value: null,
      isFailure: false,
      error: null
    };
    return HttpResponse.json(response);
  }),

  // Delete notification
  http.delete(`${API_PREFIX}/notifications/:id`, () => {
    const response: ApiResponse<void> = {
      isSuccess: true,
      value: null,
      isFailure: false,
      error: null
    };
    return HttpResponse.json(response);
  }),

  // Clear all notifications
  http.delete(`${API_PREFIX}/notifications/clear`, () => {
    const response: ApiResponse<void> = {
      isSuccess: true,
      value: null,
      isFailure: false,
      error: null
    };
    return HttpResponse.json(response);
  }),

  // Get unread count
  http.get(`${API_PREFIX}/notifications/unread-count`, () => {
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
