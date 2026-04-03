/**
 * Hook to share files
 */

import { ensureApiResponseSuccess, useApiMutation } from '@/core/hooks/useApi';
import type { ApiError } from '@/core/types/api.types';
import { shareFile } from '../api/files.api';

export const useFileShare = () => {
  return useApiMutation<void, ApiError, { fileId: string; userIds: string[]; permissions: string }>({
    mutationFn: async ({ fileId, userIds, permissions }) => {
      const response = await shareFile(fileId, { userIds, permissions });
      ensureApiResponseSuccess(response, 'Failed to share file');
    },
    meta: {
      invalidateQueries: [['files']],
    },
  });
};

export default useFileShare;
