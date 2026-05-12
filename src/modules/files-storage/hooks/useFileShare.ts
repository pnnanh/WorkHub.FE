/**
 * Hook to share files
 */

import { ensureApiResponseSuccess, useApiMutation } from '@/core/hooks/useApi';
import type { ApiError } from '@/core/types/api.types';
import { shareFile } from '../api/files.api';

export const useFileShare = () => {
  return useApiMutation<void, ApiError, { fileId: string; userIds: string[]; generatePublicLink?: boolean; expiryMinutes?: number }>({
    mutationFn: async ({ fileId, userIds, generatePublicLink = false, expiryMinutes }) => {
      const response = await shareFile(fileId, { userIds, generatePublicLink, expiryMinutes });
      ensureApiResponseSuccess(response, 'Failed to share file');
    },
    meta: {
      invalidateQueries: [['files']],
    },
  });
};

export default useFileShare;
