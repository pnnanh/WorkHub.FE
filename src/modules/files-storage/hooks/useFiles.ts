import { useApiQuery } from '@/core/hooks/useApi';
import { getFiles, getFileMetadata, getEntityFiles } from '../api/files.api';
import { fileKeys } from '../api/queryKeys';
import type { GetFilesParams } from '../types/file.types';

export const useFiles = (params?: GetFilesParams) => {
  return useApiQuery({
    queryKey: fileKeys.list(params),
    queryFn: () => getFiles(params),
  });
};

export const useFileMetadata = (fileId: string) => {
  return useApiQuery({
    queryKey: fileKeys.detail(fileId),
    queryFn: () => getFileMetadata(fileId),
    enabled: !!fileId,
  });
};

export const useEntityFiles = (entityType: string, entityId: string) => {
  return useApiQuery({
    queryKey: fileKeys.entity(entityType, entityId),
    queryFn: () => getEntityFiles(entityType, entityId),
    enabled: !!entityType && !!entityId,
  });
};
