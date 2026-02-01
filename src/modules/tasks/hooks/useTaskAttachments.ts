/**
 * Hook to fetch task attachments
 */

import { useApiQuery } from '../../../core/hooks/useApi';
import { getTaskAttachments } from '../api';
import type { TaskAttachment } from '../types';

export const useTaskAttachments = (taskId?: string, enabled: boolean = true) => {
  return useApiQuery<TaskAttachment[], Error>({
    queryKey: ['task-attachments', taskId],
    enabled: Boolean(taskId) && enabled,
    queryFn: async () => {
      if (!taskId) throw new Error('Task ID is required');
      const response = await getTaskAttachments(taskId);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load task attachments');
      }
      return response.value;
    },
  });
};

export default useTaskAttachments;
