/**
 * Mutation hooks for user operations
 */

import { useApiMutation } from '../../../core/hooks/useApi';
import { activateUser, deactivateUser } from '../api/users.api';
import type { DeactivateUserRequest } from '../types';

export const useActivateUser = (id?: string) => {
    return useApiMutation<void, Error, void>({
        mutationFn: async () => {
            if (!id) throw new Error('User ID is required');
            const response = await activateUser(id);
            if (!response.isSuccess) {
                throw new Error(response.error?.message || 'Failed to activate user');
            }
        },
        meta: {
            invalidateQueries: [['user', id], ['users']],
        },
    });
};

export const useDeactivateUser = (id?: string) => {
    return useApiMutation<void, Error, DeactivateUserRequest | undefined>({
        mutationFn: async (payload) => {
            if (!id) throw new Error('User ID is required');
            const response = await deactivateUser(id, payload);
            if (!response.isSuccess) {
                throw new Error(response.error?.message || 'Failed to deactivate user');
            }
        },
        meta: {
            invalidateQueries: [['user', id], ['users']],
        },
    });
};
