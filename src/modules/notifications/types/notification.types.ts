// Enums
export enum NotificationType {
  System = 0,
  TaskAssigned = 1,
  TaskUpdated = 2,
  TaskCompleted = 3,
  MeetingInvite = 4,
  MeetingReminder = 5,
  ChatMention = 6,
  TeamInvite = 7,
  FileShared = 8,
}

export enum NotificationPriority {
  Low = 0,
  Normal = 1,
  High = 2,
  Urgent = 3,
}

// Core Types
export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  readAt?: string;
  actionUrl?: string;
  metadata?: Record<string, unknown>;
}

// Request/Response Types
export interface GetNotificationsParams {
  isRead?: boolean;
  type?: NotificationType;
  priority?: NotificationPriority;
  pageNumber?: number;
  pageSize?: number;
}

export interface MarkNotificationsReadRequest {
  notificationIds: string[];
}

export interface SendNotificationRequest {
  userId?: string;
  userIds?: string[];
  type: NotificationType;
  priority?: NotificationPriority;
  title: string;
  message: string;
  actionUrl?: string;
  metadata?: Record<string, unknown>;
}

export interface NotificationSettingsPayload {
  emailNotifications?: Record<string, boolean>;
  pushNotifications?: Record<string, boolean>;
}
