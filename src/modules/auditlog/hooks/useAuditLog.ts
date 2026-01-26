import { useApiQuery, useApiMutation } from '@/core/hooks/useApi';
import { getAuditLogs, getEntityAudit, getUserActivity, searchAuditLogs, exportAuditLogs } from '../api/auditlog.api';
import type { GetAuditLogsParams, SearchAuditLogsParams } from '../types/auditlog.types';

export const useAuditLog = (params?: GetAuditLogsParams) => {
  return useApiQuery({
    queryKey: ['auditlog', params],
    queryFn: () => getAuditLogs(params),
  });
};

export const useEntityAudit = (entityType: string, entityId: string) => {
  return useApiQuery({
    queryKey: ['auditlog', 'entity', entityType, entityId],
    queryFn: () => getEntityAudit(entityType, entityId),
    enabled: !!entityType && !!entityId,
  });
};

export const useUserActivity = (
  userId: string,
  params?: { startDate?: string; endDate?: string; pageNumber?: number; pageSize?: number }
) => {
  return useApiQuery({
    queryKey: ['auditlog', 'user', userId, params],
    queryFn: () => getUserActivity(userId, params),
    enabled: !!userId,
  });
};

export const useSearchAuditLogs = (params: SearchAuditLogsParams) => {
  return useApiQuery({
    queryKey: ['auditlog', 'search', params],
    queryFn: () => searchAuditLogs(params),
    enabled: !!params.query,
  });
};

export const useExportAuditLogs = () => {
  return useApiMutation({
    mutationFn: (params: SearchAuditLogsParams) => exportAuditLogs(params),
  });
};

