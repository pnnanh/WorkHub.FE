/**
 * Organizations API wrappers
 */

import { API_ENDPOINTS } from '../../../config/api.config';
import { request } from '../../../core/api/axios.config';
import type { ApiResponse, PaginatedResponse } from '../../../core/types/api.types';
import type {
  Organization,
  OrganizationDetails,
  CreateOrganizationRequest,
  UpdateOrganizationRequest,
  AddMemberRequest,
  UpdateMemberRoleRequest,
  OrganizationsQueryParams,
  OrganizationMembersQueryParams,
  OrganizationMember,
} from '../types';

export const createOrganization = (
  payload: CreateOrganizationRequest
): Promise<ApiResponse<Organization>> =>
  request<Organization>({
    url: API_ENDPOINTS.organizations.create,
    method: 'POST',
    data: payload,
  });

export const updateOrganization = (
  id: string,
  payload: UpdateOrganizationRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.organizations.update(id),
    method: 'PUT',
    data: payload,
  });

export const getOrganization = (id: string): Promise<ApiResponse<OrganizationDetails>> =>
  request<OrganizationDetails>({
    url: API_ENDPOINTS.organizations.get(id),
    method: 'GET',
  });

export const listOrganizations = (
  params?: OrganizationsQueryParams
): Promise<ApiResponse<PaginatedResponse<Organization>>> =>
  request<PaginatedResponse<Organization>>({
    url: API_ENDPOINTS.organizations.list,
    method: 'GET',
    params,
  });

export const archiveOrganization = (id: string): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.organizations.archive(id),
    method: 'DELETE',
  });

export const addOrganizationMember = (
  id: string,
  payload: AddMemberRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.organizations.addMember(id),
    method: 'POST',
    data: payload,
  });

export const removeOrganizationMember = (
  id: string,
  userId: string
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.organizations.removeMember(id, userId),
    method: 'DELETE',
  });

export const updateMemberRole = (
  id: string,
  userId: string,
  payload: UpdateMemberRoleRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.organizations.updateRole(id, userId),
    method: 'PUT',
    data: payload,
  });

export const getOrganizationMembers = (
  id: string,
  params?: OrganizationMembersQueryParams
): Promise<ApiResponse<PaginatedResponse<OrganizationMember>>> =>
  request<PaginatedResponse<OrganizationMember>>({
    url: API_ENDPOINTS.organizations.members(id),
    method: 'GET',
    params,
  });
