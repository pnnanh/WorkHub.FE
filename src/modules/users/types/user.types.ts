/**
 * Users module types
 */

import type { ApiResponse, PaginatedResponse } from '../../../core/types/api.types';
import type { BaseEntity, PaginationParams } from '../../../core/types/common.types';

export enum UserStatus {
  Pending = 'Pending',
  Active = 'Active',
  Inactive = 'Inactive',
  Suspended = 'Suspended',
}

export interface UserProfile extends BaseEntity {
  email: string;
  firstName: string;
  lastName: string;
  status: UserStatus;
  phoneNumber?: string;
  avatar?: string;
  bio?: string;
}

export interface UserListItem {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: UserStatus;
  createdAt: string;
}

export interface UpdateProfileRequest {
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  avatar?: string;
  bio?: string;
}

export interface UserPreferences {
  language?: string;
  timezone?: string;
  theme?: 'light' | 'dark' | 'auto';
  dateFormat?: string;
  reduceMotion?: boolean;
  highContrast?: boolean;
  screenReaderOptimizations?: boolean;
  profileVisibility?: boolean;
  showOnlineStatus?: boolean;
  activityStatus?: boolean;
}

export interface DeactivateUserRequest {
  reason?: string;
}

export interface UsersQueryParams extends PaginationParams {
  search?: string;
  status?: UserStatus;
  [key: string]: unknown;
}

export interface UserPermissionsDto {
  roles: string[];
  permissions: string[];
}

export type UserProfileResponse = ApiResponse<UserProfile>;
export type UserListResponse = ApiResponse<PaginatedResponse<UserListItem>>;
export type UpdateProfileResponse = ApiResponse<void>;
