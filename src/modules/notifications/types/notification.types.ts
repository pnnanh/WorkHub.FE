// Enums
export enum NotificationType {
  TaskAssigned = 0,
  TaskStatusChanged = 1,
  TaskCommentAdded = 2,
  MeetingScheduled = 3,
  MeetingRescheduled = 4,
  MeetingReminder = 5,
  MeetingStarted = 6,
  TeamInvitation = 7,
  OrganizationInvitation = 8,
  Mention = 9,
  PasswordReset = 10,
  EmailVerification = 11,
  MessageReceived = 12,
  FileUploaded = 13,
  System = 99,

  // Legacy aliases kept for backward compatibility in existing FE code.
  TaskUpdated = TaskStatusChanged,
  TaskCompleted = TaskStatusChanged,
  MeetingInvite = MeetingScheduled,
  ChatMention = Mention,
  TeamInvite = TeamInvitation,
  FileShared = FileUploaded,
}

export enum NotificationPriority {
  Low = 0,
  Medium = 1,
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
