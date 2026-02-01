// Enums
export enum AuditAction {
  Created = 0,
  Updated = 1,
  Deleted = 2,
  Viewed = 3,
  Archived = 4,
  Restored = 5,
  StatusChanged = 6,
  PermissionChanged = 7,
  MemberAdded = 8,
  MemberRemoved = 9,
  FileUploaded = 10,
  FileDeleted = 11,
  Login = 12,
  Logout = 13,
  PasswordChanged = 14,
  Other = 99,
}

export enum EntityType {
  User = 0,
  Organization = 1,
  Team = 2,
  Task = 3,
  Meeting = 4,
  ChatRoom = 5,
  File = 6,
  CalendarEvent = 7,
  Notification = 8,
}

// Core Types
export interface AuditLog {
  id: string;
  userId: string;
  userName?: string;
  action: AuditAction;
  entityType: EntityType;
  entityId: string;
  entityName?: string;
  timestamp: string;
  ipAddress?: string;
  userAgent?: string;
  details?: string;
  oldValue?: string;
  newValue?: string;
  metadata?: Record<string, unknown>;
}

// Request Types
export interface GetAuditLogsParams {
  entityType?: EntityType;
  entityId?: string;
  userId?: string;
  action?: AuditAction;
  startDate?: string;
  endDate?: string;
  search?: string;
  pageNumber?: number;
  pageSize?: number;
}

export interface SearchAuditLogsParams {
  query: string;
  entityType?: EntityType;
  action?: AuditAction;
  startDate?: string;
  endDate?: string;
  pageNumber?: number;
  pageSize?: number;
}

export interface CreateAuditLogRequest {
  action: AuditAction;
  entityType: EntityType;
  entityId: string;
  entityName?: string;
  details?: string;
  oldValue?: string;
  newValue?: string;
  metadata?: Record<string, unknown>;
}
