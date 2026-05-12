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
  TransferOwnershipRequest,
  BulkInviteRequest,
  CreateInvitationRequest,
  OrganizationInvitation,
  InvitationsQueryParams,
  OrganizationStatistics,
} from '../types';

export const createOrganization = async (
  payload: CreateOrganizationRequest
): Promise<ApiResponse<Organization>> => {
  // BE returns the new organization's Guid (201 Created). Follow up with GET to return full object.
  const createResponse = await request<string>({
    url: API_ENDPOINTS.organizations.create,
    method: 'POST',
    data: payload,
  });
  if (!createResponse.isSuccess || !createResponse.value) {
    return createResponse as unknown as ApiResponse<Organization>;
  }
  return request<Organization>({
    url: API_ENDPOINTS.organizations.get(createResponse.value),
    method: 'GET',
  });
};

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

// Transfer ownership
export const transferOwnership = (
  id: string,
  payload: TransferOwnershipRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.organizations.transferOwnership(id),
    method: 'PUT',
    data: payload,
  });

// Bulk invite members
export const bulkInviteMembers = (
  id: string,
  payload: BulkInviteRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.organizations.bulkInvite(id),
    method: 'POST',
    data: payload,
  });

// Create invitation — BE returns the invitation Guid (201 Created)
export const createInvitation = (
  id: string,
  payload: CreateInvitationRequest
): Promise<ApiResponse<string>> =>
  request<string>({
    url: API_ENDPOINTS.organizations.invitations(id),
    method: 'POST',
    data: payload,
  });

// Get pending invitations
export const getInvitations = (
  id: string,
  params?: InvitationsQueryParams
): Promise<ApiResponse<PaginatedResponse<OrganizationInvitation>>> =>
  request<PaginatedResponse<OrganizationInvitation>>({
    url: API_ENDPOINTS.organizations.invitations(id),
    method: 'GET',
    params,
  });

// Cancel invitation
export const cancelInvitation = (
  organizationId: string,
  inviteId: string
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.organizations.cancelInvitation(organizationId, inviteId),
    method: 'DELETE',
  });

// Resend invitation
export const resendInvitation = (
  organizationId: string,
  inviteId: string
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.organizations.resendInvitation(organizationId, inviteId),
    method: 'POST',
  });

// Accept invitation
export const acceptInvitation = (
  organizationId: string,
  inviteId: string
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.organizations.acceptInvitation(organizationId, inviteId),
    method: 'POST',
  });

// Decline invitation
export const declineInvitation = (
  organizationId: string,
  inviteId: string
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.organizations.declineInvitation(organizationId, inviteId),
    method: 'POST',
  });

// Get organization statistics
export const getOrganizationStatistics = (
  id: string
): Promise<ApiResponse<OrganizationStatistics>> =>
  request<OrganizationStatistics>({
    url: API_ENDPOINTS.organizations.statistics(id),
    method: 'GET',
  });

