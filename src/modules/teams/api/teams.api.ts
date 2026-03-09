/**
 * Teams API wrappers
 */

import { API_ENDPOINTS } from '../../../config/api.config';
import { request } from '../../../core/api/axios.config';
import type { ApiResponse, PaginatedResponse } from '../../../core/types/api.types';
import type {
  Team,
  TeamDetails,
  CreateTeamRequest,
  UpdateTeamRequest,
  AddTeamMemberRequest,
  TransferLeadRequest,
  TeamsQueryParams,
  TeamMembersQueryParams,
  TeamMember,
} from '../types';

export const createTeam = (payload: CreateTeamRequest): Promise<ApiResponse<Team>> =>
  request<Team>({
    url: API_ENDPOINTS.teams.create,
    method: 'POST',
    data: payload,
  });

export const updateTeam = (
  id: string,
  payload: UpdateTeamRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.teams.update(id),
    method: 'PUT',
    data: payload,
  });

export const getTeam = (id: string): Promise<ApiResponse<TeamDetails>> =>
  request<TeamDetails>({
    url: API_ENDPOINTS.teams.get(id),
    method: 'GET',
  });

export const listTeams = (
  params?: TeamsQueryParams
): Promise<ApiResponse<PaginatedResponse<Team>>> =>
  request<PaginatedResponse<Team>>({
    url: API_ENDPOINTS.teams.list,
    method: 'GET',
    params,
  });

export const archiveTeam = (id: string): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.teams.archive(id),
    method: 'DELETE',
  });

export const unarchiveTeam = (id: string): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.teams.unarchive(id),
    method: 'PUT',
  });

export const addTeamMember = (
  id: string,
  payload: AddTeamMemberRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.teams.addMember(id),
    method: 'POST',
    data: payload,
  });

export const removeTeamMember = (id: string, userId: string): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.teams.removeMember(id, userId),
    method: 'DELETE',
  });

export const transferLead = (
  id: string,
  payload: TransferLeadRequest
): Promise<ApiResponse<void>> =>
  request<void>({
    url: API_ENDPOINTS.teams.transferLead(id),
    method: 'PUT',
    data: payload,
  });

export const getTeamMembers = (
  id: string,
  params?: TeamMembersQueryParams
): Promise<ApiResponse<PaginatedResponse<TeamMember>>> =>
  request<PaginatedResponse<TeamMember>>({
    url: API_ENDPOINTS.teams.members(id),
    method: 'GET',
    params,
  });

export const getTeamStatistics = (id: string): Promise<ApiResponse<Record<string, unknown>>> =>
  request<Record<string, unknown>>({
    url: API_ENDPOINTS.teams.statistics(id),
    method: 'GET',
  });

export const searchTeams = (query: string): Promise<ApiResponse<PaginatedResponse<Team>>> =>
  request<PaginatedResponse<Team>>({
    url: API_ENDPOINTS.teams.search,
    method: 'GET',
    params: { query },
  });

