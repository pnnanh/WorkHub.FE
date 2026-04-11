/**
 * Hook to fetch storage statistics
 */

import { unwrapApiResponse, useApiQuery } from '@/core/hooks/useApi';
import type { ApiError } from '@/core/types/api.types';
import { getStorageStatistics } from '../api/files.api';
import { fileKeys } from '../api/queryKeys';

export interface StorageStatistics {
  totalFiles?: number;
  totalSizeBytes?: number;
  recentUploads?: number;
  imagesCount?: number;
  documentsCount?: number;
  videosCount?: number;
}

export const useFileStatistics = () => {
  return useApiQuery<StorageStatistics, ApiError>({
    queryKey: fileKeys.statistics(),
    queryFn: async () => {
      const response = await getStorageStatistics();
      return unwrapApiResponse(response, 'Failed to load storage statistics') as StorageStatistics;
    },
  });
};

export default useFileStatistics;
