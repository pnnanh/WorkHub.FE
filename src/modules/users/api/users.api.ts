/**
 * Users API wrappers
 */

import { API_ENDPOINTS } from '../../../config/api.config';
import { request } from '../../../core/api/axios.config';
import type { ApiResponse, PaginatedResponse } from '../../../core/types/api.types';
import type {
  UserProfile,
  UserListItem,
  UpdateProfileRequest,
  UsersQueryParams,
  DeactivateUserRequest,
  UserPreferences,
  UserPermissionsDto,
} from '../types';

export const getCurrentUser = (): Promise<ApiResponse<UserProfile>> =>
  request<UserProfile>({
    url: API_ENDPOINTS.users.me,
    method: 'GET',
  });

export const getUserProfile = (id: string): Promise<ApiResponse<UserProfile>> =>
  request<UserProfile>({
    url: API_ENDPOINTS.users.profile(id),
    method: 'GET',
  });

export const updateUserProfile = (
  id: string,
  payload: UpdateProfileRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.users.updateProfile(id),
    method: 'PUT',
    data: payload,
  });

export const deactivateUser = (
  id: string,
  payload?: DeactivateUserRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.users.deactivate(id),
    method: 'POST',
    data: payload,
  });

export const activateUser = (id: string): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.users.activate(id),
    method: 'PUT',
  });

export const suspendUser = (id: string): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.users.suspend(id),
    method: 'PUT',
  });

export const listUsers = (
  params?: UsersQueryParams
): Promise<ApiResponse<PaginatedResponse<UserListItem>>> =>
  request<PaginatedResponse<UserListItem>>({
    url: API_ENDPOINTS.users.list,
    method: 'GET',
    params,
  });

export const searchUsers = (query: string): Promise<ApiResponse<PaginatedResponse<UserListItem>>> =>
  request<PaginatedResponse<UserListItem>>({
    url: API_ENDPOINTS.users.search,
    method: 'GET',
    params: { searchTerm: query },
  });

export const getCurrentUserPermissions = (): Promise<ApiResponse<UserPermissionsDto>> =>
  request<UserPermissionsDto>({
    url: API_ENDPOINTS.users.myPermissions,
    method: 'GET',
  });

export const updatePreferences = (preferences: UserPreferences): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.users.updatePreferences,
    method: 'PUT',
    data: preferences,
  });

export const getUserPreferences = (id: string): Promise<ApiResponse<UserPreferences>> =>
  request<UserPreferences>({
    url: API_ENDPOINTS.users.getPreferences(id),
    method: 'GET',
  });

