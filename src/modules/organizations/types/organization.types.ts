/**
 * Organizations module types
 */

import type { ApiResponse, PaginatedResponse } from '../../../core/types/api.types';
import type { BaseEntity, PaginationParams } from '../../../core/types/common.types';

export enum OrganizationStatus {
  Active = 'Active',
  Archived = 'Archived',
}

export enum OrganizationMemberRole {
  Owner = 'Owner',
  Admin = 'Admin',
  Member = 'Member',
}

export interface Organization extends BaseEntity {
  name: string;
  description?: string;
  industry?: string;
  logoUrl?: string;
  status: OrganizationStatus;
  memberCount?: number;
}

export interface OrganizationDetails extends Organization {
  memberCount: number;
  teamCount?: number;
}

export interface OrganizationMember {
  id: string;
  organizationId: string;
  userId: string;
  role: OrganizationMemberRole;
  joinedAt: string;
  // User details from join
  email?: string;
  firstName?: string;
  lastName?: string;
}

export interface CreateOrganizationRequest {
  name: string;
  description?: string;
  industry?: string;
  logoUrl?: string;
}

export interface UpdateOrganizationRequest {
  name: string;
  description?: string;
  industry?: string;
  logoUrl?: string;
}

export interface AddMemberRequest {
  userId: string;
  role: OrganizationMemberRole;
}

export interface UpdateMemberRoleRequest {
  role: OrganizationMemberRole;
}

export interface OrganizationsQueryParams extends PaginationParams {
  search?: string;
  status?: OrganizationStatus;
  [key: string]: unknown;
}

export interface OrganizationMembersQueryParams extends PaginationParams {
  search?: string;
  role?: OrganizationMemberRole;
  [key: string]: unknown;
}

export type OrganizationResponse = ApiResponse<Organization>;
export type OrganizationDetailsResponse = ApiResponse<OrganizationDetails>;
export type OrganizationsListResponse = ApiResponse<PaginatedResponse<Organization>>;
export type OrganizationMembersListResponse = ApiResponse<PaginatedResponse<OrganizationMember>>;
