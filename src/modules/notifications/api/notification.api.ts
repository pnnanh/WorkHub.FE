import { request } from '@/core/api/axios.config';
import { API_ENDPOINTS } from '@/config/api.config';
import type { ApiResponse } from '@/core/types/api.types';
import type {
  Notification,
  GetNotificationsParams,
  MarkNotificationsReadRequest,
  SendNotificationRequest,
} from '../types/notification.types';

type NotificationSettingsPayload = Record<string, unknown>;
type NotificationStatistics = Record<string, unknown>;

// Get user notifications
export const getNotifications = async (
  params?: GetNotificationsParams
): Promise<ApiResponse<Notification[]>> => {
  return request<Notification[]>({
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

// Mark multiple notifications as read
export const markMultipleAsRead = async (
  data: MarkNotificationsReadRequest
): Promise<ApiResponse<void>> => {
  return request<void>({
    url: API_ENDPOINTS.notifications.markMultipleRead,
    method: 'PUT',
    data,
  });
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

// Send notification
export const sendNotification = async (
  data: SendNotificationRequest
): Promise<ApiResponse<void>> => {
  return request<void>({
    url: API_ENDPOINTS.notifications.send,
    method: 'POST',
    data,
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

