import { useApiQuery } from '@/core/hooks/useApi';
import { getFiles, getFileMetadata, getEntityFiles } from '../api/files.api';
import type { GetFilesParams } from '../types/file.types';

export const useFiles = (params?: GetFilesParams) => {
  return useApiQuery({
    queryKey: ['files', params],
    queryFn: () => getFiles(params),
  });
};

export const useFileMetadata = (fileId: string) => {
  return useApiQuery({
    queryKey: ['files', fileId],
    queryFn: () => getFileMetadata(fileId),
    enabled: !!fileId,
  });
};

export const useEntityFiles = (entityType: string, entityId: string) => {
  return useApiQuery({
    queryKey: ['files', 'entity', entityType, entityId],
    queryFn: () => getEntityFiles(entityType, entityId),
    enabled: !!entityType && !!entityId,
  });
};
