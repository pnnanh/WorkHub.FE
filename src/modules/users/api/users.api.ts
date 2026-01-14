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
} from '../types';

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
    method: 'DELETE',
    data: payload,
  });

export const activateUser = (id: string): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.users.activate(id),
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
