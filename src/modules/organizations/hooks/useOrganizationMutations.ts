/**
 * Mutation hooks for organization operations
 */

import { createClientApiError, ensureApiResponseSuccess, unwrapApiResponse, useApiMutation } from '../../../core/hooks/useApi';
import type { ApiError } from '../../../core/types/api.types';
import {
  createOrganization,
  updateOrganization,
  archiveOrganization,
  addOrganizationMember,
  removeOrganizationMember,
  updateMemberRole,
  acceptInvitation,
  declineInvitation,
} from '../api';
import { organizationKeys } from '../api/queryKeys';
import type {
  CreateOrganizationRequest,
  UpdateOrganizationRequest,
  AddMemberRequest,
  UpdateMemberRoleRequest,
  Organization,
} from '../types';

export const useCreateOrganization = () => {
  return useApiMutation<Organization, ApiError, CreateOrganizationRequest>({
    mutationFn: async (payload) => {
      const response = await createOrganization(payload);
      return unwrapApiResponse(response, 'Failed to create organization');
    },
    meta: {
      invalidateQueries: [organizationKeys.all()],
    },
  });
};

export const useUpdateOrganization = (id?: string) => {
  return useApiMutation<void, ApiError, UpdateOrganizationRequest>({
    mutationFn: async (payload) => {
      if (!id) throw createClientApiError('Organization ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await updateOrganization(id, payload);
      ensureApiResponseSuccess(response, 'Failed to update organization');
    },
    meta: {
      invalidateQueries: [organizationKeys.detail(id), organizationKeys.all()],
    },
  });
};

export const useArchiveOrganization = (id?: string) => {
  return useApiMutation<void, ApiError, void>({
    mutationFn: async () => {
      if (!id) throw createClientApiError('Organization ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await archiveOrganization(id);
      ensureApiResponseSuccess(response, 'Failed to archive organization');
    },
    meta: {
      invalidateQueries: [organizationKeys.detail(id), organizationKeys.all()],
    },
  });
};

export const useAddMember = (organizationId?: string) => {
  return useApiMutation<void, ApiError, AddMemberRequest>({
    mutationFn: async (payload) => {
      if (!organizationId) throw createClientApiError('Organization ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await addOrganizationMember(organizationId, payload);
      ensureApiResponseSuccess(response, 'Failed to add member');
    },
    meta: {
      invalidateQueries: [organizationKeys.members(organizationId)],
    },
  });
};

export const useRemoveMember = (organizationId?: string) => {
  return useApiMutation<void, ApiError, string>({
    mutationFn: async (userId) => {
      if (!organizationId) throw createClientApiError('Organization ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await removeOrganizationMember(organizationId, userId);
      ensureApiResponseSuccess(response, 'Failed to remove member');
    },
    meta: {
      invalidateQueries: [organizationKeys.members(organizationId)],
    },
  });
};

export const useUpdateMemberRole = (organizationId?: string) => {
  return useApiMutation<void, ApiError, { userId: string; payload: UpdateMemberRoleRequest }>({
    mutationFn: async ({ userId, payload }) => {
      if (!organizationId) throw createClientApiError('Organization ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await updateMemberRole(organizationId, userId, payload);
      ensureApiResponseSuccess(response, 'Failed to update member role');
    },
    meta: {
      invalidateQueries: [organizationKeys.members(organizationId)],
    },
  });
};

export const useAcceptInvitation = (organizationId?: string) => {
  return useApiMutation<void, ApiError, string>({
    mutationFn: async (inviteId) => {
      if (!organizationId) throw createClientApiError('Organization ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await acceptInvitation(organizationId, inviteId);
      ensureApiResponseSuccess(response, 'Failed to accept invitation');
    },
    meta: {
      invalidateQueries: [organizationKeys.invitations(organizationId), organizationKeys.members(organizationId), organizationKeys.detail(organizationId)],
    },
  });
};

export const useDeclineInvitation = (organizationId?: string) => {
  return useApiMutation<void, ApiError, string>({
    mutationFn: async (inviteId) => {
      if (!organizationId) throw createClientApiError('Organization ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await declineInvitation(organizationId, inviteId);
      ensureApiResponseSuccess(response, 'Failed to decline invitation');
    },
    meta: {
      invalidateQueries: [organizationKeys.invitations(organizationId), organizationKeys.detail(organizationId)],
    },
  });
};
