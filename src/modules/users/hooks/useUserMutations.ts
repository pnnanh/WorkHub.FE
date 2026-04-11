/**
 * Mutation hooks for user operations
 */

import { createClientApiError, ensureApiResponseSuccess, useApiMutation } from '../../../core/hooks/useApi';
import type { ApiError } from '../../../core/types/api.types';
import { activateUser, deactivateUser } from '../api/users.api';
import { userKeys } from '../api/queryKeys';
import type { DeactivateUserRequest } from '../types';

export const useActivateUser = (id?: string) => {
    return useApiMutation<void, ApiError, void>({
        mutationFn: async () => {
            if (!id) throw createClientApiError('User ID is required', { code: 'General.BadRequest', statusCode: 400 });
            const response = await activateUser(id);
            ensureApiResponseSuccess(response, 'Failed to activate user');
        },
        meta: {
            invalidateQueries: [userKeys.detail(id), userKeys.all()],
        },
    });
};

export const useDeactivateUser = (id?: string) => {
    return useApiMutation<void, ApiError, DeactivateUserRequest | undefined>({
        mutationFn: async (payload) => {
            if (!id) throw createClientApiError('User ID is required', { code: 'General.BadRequest', statusCode: 400 });
            const response = await deactivateUser(id, payload);
            ensureApiResponseSuccess(response, 'Failed to deactivate user');
        },
        meta: {
            invalidateQueries: [userKeys.detail(id), userKeys.all()],
        },
    });
};
