/**
 * Hook to fetch task history
 */

import { createClientApiError, unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import { getTaskHistory } from '../api';
import { taskKeys } from '../api/queryKeys';
import type { ApiError } from '../../../core/types/api.types';
import type { TaskHistoryEntry } from '../types';

export const useTaskHistory = (taskId?: string, enabled: boolean = true) => {
  return useApiQuery<TaskHistoryEntry[], ApiError>({
    queryKey: taskKeys.history(taskId),
    enabled: Boolean(taskId) && enabled,
    queryFn: async () => {
      if (!taskId) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await getTaskHistory(taskId);
      return unwrapApiResponse(response, 'Failed to load task history');
    },
  });
};

export default useTaskHistory;
