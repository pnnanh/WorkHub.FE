/**
 * Hook to share files
 */

import { useApiMutation } from '@/core/hooks/useApi';
import { shareFile } from '../api/files.api';

export const useFileShare = () => {
  return useApiMutation<void, Error, { fileId: string; userIds: string[]; permissions: string }>({
    mutationFn: async ({ fileId, userIds, permissions }) => {
      const response = await shareFile(fileId, { userIds, permissions });
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to share file');
      }
    },
    meta: {
      invalidateQueries: [['files']],
    },
  });
};

export default useFileShare;
