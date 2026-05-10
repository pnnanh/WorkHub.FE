/**
 * Hook to fetch task labels
 */

import { createClientApiError, unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import { getTaskLabels } from '../api';
import { taskKeys } from '../api/queryKeys';
import type { ApiError } from '../../../core/types/api.types';
import type { TaskLabel } from '../types';

export const useTaskLabels = (taskId?: string) => {
  return useApiQuery<TaskLabel[], ApiError>({
    queryKey: taskKeys.labels(taskId),
    enabled: Boolean(taskId),
    queryFn: async () => {
      if (!taskId) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await getTaskLabels(taskId);
      return unwrapApiResponse(response, 'Failed to load task labels');
    },
  });
};

export default useTaskLabels;