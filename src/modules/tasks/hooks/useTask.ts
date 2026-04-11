/**
 * Hook to fetch task details
 */

import { createClientApiError, unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import { getTask } from '../api';
import { taskKeys } from '../api/queryKeys';
import type { ApiError } from '../../../core/types/api.types';
import type { TaskDetails } from '../types';

export const useTask = (id?: string) => {
  return useApiQuery<TaskDetails, ApiError>({
    queryKey: taskKeys.detail(id),
    enabled: Boolean(id),
    queryFn: async () => {
      if (!id) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await getTask(id);
      return unwrapApiResponse(response, 'Failed to load task');
    },
  });
};

export default useTask;
