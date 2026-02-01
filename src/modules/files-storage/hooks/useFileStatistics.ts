/**
 * Hook to fetch storage statistics
 */

import { useApiQuery } from '@/core/hooks/useApi';
import { getStorageStatistics } from '../api/files.api';

export interface StorageStatistics {
  totalFiles?: number;
  totalSizeBytes?: number;
  recentUploads?: number;
  imagesCount?: number;
  documentsCount?: number;
  videosCount?: number;
}

export const useFileStatistics = () => {
  return useApiQuery<StorageStatistics, Error>({
    queryKey: ['files', 'statistics'],
    queryFn: async () => {
      const response = await getStorageStatistics();
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load storage statistics');
      }
      return response.value as StorageStatistics;
    },
  });
};

export default useFileStatistics;
