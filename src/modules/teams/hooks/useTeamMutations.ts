/**
 * Mutation hooks for team operations
 */

import { createClientApiError, ensureApiResponseSuccess, unwrapApiResponse, useApiMutation } from '../../../core/hooks/useApi';
import type { ApiError } from '../../../core/types/api.types';
import {
  createTeam,
  updateTeam,
  archiveTeam,
  unarchiveTeam,
  addTeamMember,
  removeTeamMember,
  transferLead,
} from '../api';
import { teamKeys } from '../api/queryKeys';
import type {
  CreateTeamRequest,
  UpdateTeamRequest,
  AddTeamMemberRequest,
  TransferLeadRequest,
  Team,
} from '../types';

export const useCreateTeam = () => {
  return useApiMutation<Team, ApiError, CreateTeamRequest>({
    mutationFn: async (payload) => {
      const response = await createTeam(payload);
      return unwrapApiResponse(response, 'Failed to create team');
    },
    meta: {
      invalidateQueries: [teamKeys.all()],
    },
  });
};

export const useUpdateTeam = (id?: string) => {
  return useApiMutation<void, ApiError, UpdateTeamRequest>({
    mutationFn: async (payload) => {
      if (!id) throw createClientApiError('Team ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await updateTeam(id, payload);
      ensureApiResponseSuccess(response, 'Failed to update team');
    },
    meta: {
      invalidateQueries: [teamKeys.detail(id), teamKeys.all()],
    },
  });
};

export const useArchiveTeam = (id?: string) => {
  return useApiMutation<void, ApiError, void>({
    mutationFn: async () => {
      if (!id) throw createClientApiError('Team ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await archiveTeam(id);
      ensureApiResponseSuccess(response, 'Failed to archive team');
    },
    meta: {
      invalidateQueries: [teamKeys.detail(id), teamKeys.all()],
    },
  });
};

export const useUnarchiveTeam = () => {
  return useApiMutation<void, ApiError, string>({
    mutationFn: async (teamId) => {
      if (!teamId) throw createClientApiError('Team ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await unarchiveTeam(teamId);
      ensureApiResponseSuccess(response, 'Failed to unarchive team');
    },
    meta: {
      invalidateQueries: [teamKeys.all()],
    },
  });
};

export const useAddTeamMember = (teamId?: string) => {
  return useApiMutation<void, ApiError, AddTeamMemberRequest>({
    mutationFn: async (payload) => {
      if (!teamId) throw createClientApiError('Team ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await addTeamMember(teamId, payload);
      ensureApiResponseSuccess(response, 'Failed to add member');
    },
    meta: {
      invalidateQueries: [teamKeys.members(teamId)],
    },
  });
};

export const useRemoveTeamMember = (teamId?: string) => {
  return useApiMutation<void, ApiError, string>({
    mutationFn: async (userId) => {
      if (!teamId) throw createClientApiError('Team ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await removeTeamMember(teamId, userId);
      ensureApiResponseSuccess(response, 'Failed to remove member');
    },
    meta: {
      invalidateQueries: [teamKeys.members(teamId)],
    },
  });
};

export const useTransferLead = (teamId?: string) => {
  return useApiMutation<void, ApiError, TransferLeadRequest>({
    mutationFn: async (payload) => {
      if (!teamId) throw createClientApiError('Team ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await transferLead(teamId, payload);
      ensureApiResponseSuccess(response, 'Failed to transfer lead');
    },
    meta: {
      invalidateQueries: [teamKeys.detail(teamId), teamKeys.members(teamId)],
    },
  });
};
