/**
 * Hook to fetch storage statistics
 */

import { unwrapApiResponse, useApiQuery } from '@/core/hooks/useApi';
import type { ApiError } from '@/core/types/api.types';
import { getStorageStatistics } from '../api/files.api';
import { fileKeys } from '../api/queryKeys';
import { useUserStore } from '@/store/userStore';

export interface StorageStatistics {
  totalFiles?: number;
  totalSizeBytes?: number;
  recentUploads?: number;
  imagesCount?: number;
  documentsCount?: number;
  videosCount?: number;
}

export const useFileStatistics = () => {
  const activeOrganizationId = useUserStore((s) => s.activeOrganizationId);

  return useApiQuery<StorageStatistics, ApiError>({
    queryKey: fileKeys.statistics(),
    queryFn: async () => {
      if (!activeOrganizationId) {
        throw new Error('No active organization');
      }
      const response = await getStorageStatistics(activeOrganizationId);
      return unwrapApiResponse(response, 'Failed to load storage statistics') as StorageStatistics;
    },
    enabled: !!activeOrganizationId,
  });
};

export default useFileStatistics;
