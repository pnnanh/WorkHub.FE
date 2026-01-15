/**
 * Mutation hooks for organization operations
 */

import { useApiMutation } from '../../../core/hooks/useApi';
import {
  createOrganization,
  updateOrganization,
  archiveOrganization,
  addOrganizationMember,
  removeOrganizationMember,
  updateMemberRole,
} from '../api';
import type {
  CreateOrganizationRequest,
  UpdateOrganizationRequest,
  AddMemberRequest,
  UpdateMemberRoleRequest,
  Organization,
} from '../types';

export const useCreateOrganization = () => {
  return useApiMutation<Organization, Error, CreateOrganizationRequest>({
    mutationFn: async (payload) => {
      const response = await createOrganization(payload);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to create organization');
      }
      return response.value;
    },
    meta: {
      invalidateQueries: [['organizations']],
    },
  });
};

export const useUpdateOrganization = (id?: string) => {
  return useApiMutation<void, Error, UpdateOrganizationRequest>({
    mutationFn: async (payload) => {
      if (!id) throw new Error('Organization ID is required');
      const response = await updateOrganization(id, payload);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to update organization');
      }
    },
    meta: {
      invalidateQueries: [['organization', id], ['organizations']],
    },
  });
};

export const useArchiveOrganization = (id?: string) => {
  return useApiMutation<void, Error, void>({
    mutationFn: async () => {
      if (!id) throw new Error('Organization ID is required');
      const response = await archiveOrganization(id);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to archive organization');
      }
    },
    meta: {
      invalidateQueries: [['organization', id], ['organizations']],
    },
  });
};

export const useAddMember = (organizationId?: string) => {
  return useApiMutation<void, Error, AddMemberRequest>({
    mutationFn: async (payload) => {
      if (!organizationId) throw new Error('Organization ID is required');
      const response = await addOrganizationMember(organizationId, payload);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to add member');
      }
    },
    meta: {
      invalidateQueries: [['organization', organizationId, 'members']],
    },
  });
};

export const useRemoveMember = (organizationId?: string) => {
  return useApiMutation<void, Error, string>({
    mutationFn: async (userId) => {
      if (!organizationId) throw new Error('Organization ID is required');
      const response = await removeOrganizationMember(organizationId, userId);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to remove member');
      }
    },
    meta: {
      invalidateQueries: [['organization', organizationId, 'members']],
    },
  });
};

export const useUpdateMemberRole = (organizationId?: string) => {
  return useApiMutation<void, Error, { userId: string; payload: UpdateMemberRoleRequest }>({
    mutationFn: async ({ userId, payload }) => {
      if (!organizationId) throw new Error('Organization ID is required');
      const response = await updateMemberRole(organizationId, userId, payload);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to update member role');
      }
    },
    meta: {
      invalidateQueries: [['organization', organizationId, 'members']],
    },
  });
};
