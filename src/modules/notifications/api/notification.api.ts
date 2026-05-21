import { request } from '@/core/api/axios.config';
import { API_ENDPOINTS } from '@/config/api.config';
import type { ApiResponse } from '@/core/types/api.types';
import type { PaginatedResponse } from '@/core/types/common.types';
import type {
  Notification,
  GetNotificationsParams,
  MarkNotificationsReadRequest,
  NotificationSettingsPayload,
} from '../types/notification.types';

type NotificationStatistics = Record<string, unknown>;

// Get user notifications (paginated)
export const getNotifications = async (
  params?: GetNotificationsParams
): Promise<ApiResponse<PaginatedResponse<Notification>>> => {
  return request<PaginatedResponse<Notification>>({
    url: API_ENDPOINTS.notifications.list,
    method: 'GET',
    params: params as Record<string, unknown>,
  });
};

// Get unread count
export const getUnreadCount = async (): Promise<ApiResponse<number>> => {
  return request<number>({
    url: API_ENDPOINTS.notifications.unreadCount,
    method: 'GET',
  });
};

// Mark single notification as read
export const markAsRead = async (notificationId: string): Promise<ApiResponse<void>> => {
  return request<void>({
    url: API_ENDPOINTS.notifications.markAsRead(notificationId),
    method: 'PUT',
  });
};

// Mark multiple notifications as read — the BE does not expose a bulk endpoint,
// so we fire individual requests in parallel.
export const markMultipleAsRead = async (
  data: MarkNotificationsReadRequest
): Promise<ApiResponse<void>> => {
  await Promise.all(data.notificationIds.map((id) => markAsRead(id)));
  return { value: null as unknown as void, isSuccess: true, isFailure: false, error: null };
};

// Mark all notifications as read
export const markAllAsRead = async (): Promise<ApiResponse<void>> => {
  return request<void>({
    url: API_ENDPOINTS.notifications.markAllAsRead,
    method: 'PUT',
  });
};

// Delete notification
export const deleteNotification = async (notificationId: string): Promise<ApiResponse<void>> => {
  return request<void>({
    url: API_ENDPOINTS.notifications.delete(notificationId),
    method: 'DELETE',
  });
};

// Clear all notifications
export const clearAllNotifications = async (): Promise<ApiResponse<void>> => {
  return request<void>({
    url: API_ENDPOINTS.notifications.clear,
    method: 'DELETE',
  });
};

// Update notification settings
export const updateNotificationSettings = async (settings: NotificationSettingsPayload): Promise<ApiResponse<void>> => {
  return request<void>({
    url: API_ENDPOINTS.notifications.updateSettings,
    method: 'PUT',
    data: settings,
  });
};

// Get notification settings
export const getNotificationSettings = async (userId: string): Promise<ApiResponse<NotificationSettingsPayload>> => {
  return request<NotificationSettingsPayload>({
    url: API_ENDPOINTS.notifications.getSettings(userId),
    method: 'GET',
  });
};

// Get notification statistics
export const getNotificationStatistics = async (): Promise<ApiResponse<NotificationStatistics>> => {
  return request<NotificationStatistics>({
    url: API_ENDPOINTS.notifications.statistics,
    method: 'GET',
  });
};

// Send notification — this feature is not yet available in the backend.
// The function is kept for UI compatibility but will always return a failure response.
export const sendNotification = async (
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _data: import('../types/notification.types').SendNotificationRequest
): Promise<ApiResponse<void>> => {
  return {
    value: null as unknown as void,
    isSuccess: false,
    isFailure: true,
    error: {
      type: 'NOT_IMPLEMENTED',
      code: 'NOT_IMPLEMENTED',
      message: 'Send notification is not yet supported.',
      statusCode: 501,
    },
  };
};

