import type { GetAuditLogsParams, SearchAuditLogsParams } from '../types/auditlog.types';

export const auditlogKeys = {
  all: () => ['auditlog'] as const,
  list: (params?: GetAuditLogsParams) => ['auditlog', 'list', params ?? null] as const,
  entity: (entityType: string, entityId: string) =>
    ['auditlog', 'entity', entityType, entityId] as const,
  user: (userId: string, params?: GetAuditLogsParams) =>
    ['auditlog', 'user', userId, params ?? null] as const,
  search: (params?: SearchAuditLogsParams) => ['auditlog', 'search', params ?? null] as const,
};
