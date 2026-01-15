import { request } from '@/core/api/axios.config';
import type { ApiResponse } from '@/core/types/api.types';
import type {
  Notification,
  GetNotificationsParams,
  MarkNotificationsReadRequest,
} from '../types/notification.types';

const BASE_PATH = '/api/v1/notifications';

// Get user notifications
export const getNotifications = async (
  params?: GetNotificationsParams
): Promise<ApiResponse<Notification[]>> => {
  return request<Notification[]>({
    url: BASE_PATH,
    method: 'GET',
    params: params as Record<string, unknown>,
  });
};

// Get unread count
export const getUnreadCount = async (): Promise<ApiResponse<number>> => {
  return request<number>({
    url: `${BASE_PATH}/unread/count`,
    method: 'GET',
  });
};

// Mark single notification as read
export const markAsRead = async (notificationId: string): Promise<ApiResponse<void>> => {
  return request<void>({
    url: `${BASE_PATH}/${notificationId}/read`,
    method: 'PUT',
  });
};

// Mark multiple notifications as read
export const markMultipleAsRead = async (
  data: MarkNotificationsReadRequest
): Promise<ApiResponse<void>> => {
  return request<void>({
    url: `${BASE_PATH}/read`,
    method: 'PUT',
    data,
  });
};

// Mark all notifications as read
export const markAllAsRead = async (): Promise<ApiResponse<void>> => {
  return request<void>({
    url: `${BASE_PATH}/read/all`,
    method: 'PUT',
  });
};

// Delete notification
export const deleteNotification = async (notificationId: string): Promise<ApiResponse<void>> => {
  return request<void>({
    url: `${BASE_PATH}/${notificationId}`,
    method: 'DELETE',
  });
};

// Clear all notifications
export const clearAllNotifications = async (): Promise<ApiResponse<void>> => {
  return request<void>({
    url: BASE_PATH,
    method: 'DELETE',
  });
};
