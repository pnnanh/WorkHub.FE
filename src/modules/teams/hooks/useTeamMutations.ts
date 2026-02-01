/**
 * Mutation hooks for team operations
 */

import { useApiMutation } from '../../../core/hooks/useApi';
import {
  createTeam,
  updateTeam,
  archiveTeam,
  unarchiveTeam,
  addTeamMember,
  removeTeamMember,
  transferLead,
} from '../api';
import type {
  CreateTeamRequest,
  UpdateTeamRequest,
  AddTeamMemberRequest,
  TransferLeadRequest,
  Team,
} from '../types';

export const useCreateTeam = () => {
  return useApiMutation<Team, Error, CreateTeamRequest>({
    mutationFn: async (payload) => {
      const response = await createTeam(payload);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to create team');
      }
      return response.value;
    },
    meta: {
      invalidateQueries: [['teams']],
    },
  });
};

export const useUpdateTeam = (id?: string) => {
  return useApiMutation<void, Error, UpdateTeamRequest>({
    mutationFn: async (payload) => {
      if (!id) throw new Error('Team ID is required');
      const response = await updateTeam(id, payload);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to update team');
      }
    },
    meta: {
      invalidateQueries: [['team', id], ['teams']],
    },
  });
};

export const useArchiveTeam = (id?: string) => {
  return useApiMutation<void, Error, void>({
    mutationFn: async () => {
      if (!id) throw new Error('Team ID is required');
      const response = await archiveTeam(id);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to archive team');
      }
    },
    meta: {
      invalidateQueries: [['team', id], ['teams']],
    },
  });
};

export const useUnarchiveTeam = () => {
  return useApiMutation<void, Error, string>({
    mutationFn: async (teamId) => {
      if (!teamId) throw new Error('Team ID is required');
      const response = await unarchiveTeam(teamId);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to unarchive team');
      }
    },
    meta: {
      invalidateQueries: [['teams']],
    },
  });
};

export const useAddTeamMember = (teamId?: string) => {
  return useApiMutation<void, Error, AddTeamMemberRequest>({
    mutationFn: async (payload) => {
      if (!teamId) throw new Error('Team ID is required');
      const response = await addTeamMember(teamId, payload);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to add member');
      }
    },
    meta: {
      invalidateQueries: [['team', teamId, 'members']],
    },
  });
};

export const useRemoveTeamMember = (teamId?: string) => {
  return useApiMutation<void, Error, string>({
    mutationFn: async (userId) => {
      if (!teamId) throw new Error('Team ID is required');
      const response = await removeTeamMember(teamId, userId);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to remove member');
      }
    },
    meta: {
      invalidateQueries: [['team', teamId, 'members']],
    },
  });
};

export const useTransferLead = (teamId?: string) => {
  return useApiMutation<void, Error, TransferLeadRequest>({
    mutationFn: async (payload) => {
      if (!teamId) throw new Error('Team ID is required');
      const response = await transferLead(teamId, payload);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to transfer lead');
      }
    },
    meta: {
      invalidateQueries: [['team', teamId], ['team', teamId, 'members']],
    },
  });
};
