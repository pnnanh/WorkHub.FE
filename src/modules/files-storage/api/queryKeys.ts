import type { GetFilesParams } from '../types/file.types';

export const fileKeys = {
  all: () => ['files'] as const,
  list: (params?: GetFilesParams) => ['files', 'list', params ?? null] as const,
  detail: (fileId?: string) => ['files', 'detail', fileId ?? null] as const,
  entity: (entityType: string, entityId: string) =>
    ['files', 'entity', entityType, entityId] as const,
  statistics: () => ['files', 'statistics'] as const,
};
