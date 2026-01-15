/**
 * Teams module types
 */

import type { ApiResponse, PaginatedResponse } from '../../../core/types/api.types';
import type { BaseEntity, PaginationParams } from '../../../core/types/common.types';

export enum TeamStatus {
  Active = 'Active',
  Archived = 'Archived',
}

export enum TeamMemberRole {
  Lead = 'Lead',
  Member = 'Member',
}

export interface Team extends BaseEntity {
  organizationId: string;
  name: string;
  description?: string;
  leadId: string;
  status: TeamStatus;
  memberCount?: number;
}

export interface TeamDetails extends Team {
  memberCount: number;
  activeTasksCount?: number;
  // Lead details from join
  leadFirstName?: string;
  leadLastName?: string;
  leadEmail?: string;
}

export interface TeamMember {
  id: string;
  teamId: string;
  userId: string;
  role: TeamMemberRole;
  joinedAt: string;
  // User details from join
  email?: string;
  firstName?: string;
  lastName?: string;
}

export interface CreateTeamRequest {
  organizationId: string;
  name: string;
  description?: string;
  leadId?: string; // Optional - defaults to creator
}

export interface UpdateTeamRequest {
  name: string;
  description?: string;
}

export interface AddTeamMemberRequest {
  userId: string;
}

export interface TransferLeadRequest {
  newLeadId: string;
}

export interface TeamsQueryParams extends PaginationParams {
  organizationId?: string;
  search?: string;
  status?: TeamStatus;
  [key: string]: unknown;
}

export interface TeamMembersQueryParams extends PaginationParams {
  search?: string;
  role?: TeamMemberRole;
  [key: string]: unknown;
}

export type TeamResponse = ApiResponse<Team>;
export type TeamDetailsResponse = ApiResponse<TeamDetails>;
export type TeamsListResponse = ApiResponse<PaginatedResponse<Team>>;
export type TeamMembersListResponse = ApiResponse<PaginatedResponse<TeamMember>>;
