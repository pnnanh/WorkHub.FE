/**
 * Users list hook
 */

import { unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import { listUsers } from '../api';
import type { UsersQueryParams, UserListItem } from '../types';
import type { ApiError, PaginatedResponse } from '../../../core/types/api.types';

export const useUsers = (params?: UsersQueryParams) => {
  return useApiQuery<PaginatedResponse<UserListItem>, ApiError>({
    queryKey: ['users', params],
    queryFn: async () => {
      const response = await listUsers(params);
      return unwrapApiResponse(response, 'Failed to load users');
    },
  });
};

export default useUsers;
