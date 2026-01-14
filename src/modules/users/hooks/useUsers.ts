/**
 * Users list hook
 */

import { useApiQuery } from '../../../core/hooks/useApi';
import { listUsers } from '../api';
import type { UsersQueryParams, UserListItem } from '../types';
import type { PaginatedResponse } from '../../../core/types/api.types';

export const useUsers = (params?: UsersQueryParams) => {
  return useApiQuery<PaginatedResponse<UserListItem>, Error>({
    queryKey: ['users', params],
    queryFn: async () => {
      const response = await listUsers(params);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load users');
      }
      return response.value;
    },
  });
};

export default useUsers;
