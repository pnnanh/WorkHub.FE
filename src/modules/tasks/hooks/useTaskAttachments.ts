/**
 * Hook to fetch task attachments
 */

import { createClientApiError, unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import { getTaskAttachments } from '../api';
import { taskKeys } from '../api/queryKeys';
import type { ApiError } from '../../../core/types/api.types';
import type { TaskAttachment } from '../types';

export const useTaskAttachments = (taskId?: string, enabled: boolean = true) => {
  return useApiQuery<TaskAttachment[], ApiError>({
    queryKey: taskKeys.attachments(taskId),
    enabled: Boolean(taskId) && enabled,
    queryFn: async () => {
      if (!taskId) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await getTaskAttachments(taskId);
      return unwrapApiResponse(response, 'Failed to load task attachments');
    },
  });
};

export default useTaskAttachments;
