import { request } from '@/core/api/axios.config';
import type { ApiResponse, PaginatedResponse } from '@/core/types/api.types';
import type {
  AuditLog,
  GetAuditLogsParams,
  SearchAuditLogsParams,
} from '../types/auditlog.types';

const BASE_PATH = '/api/v1/audit';

// Get audit logs
export const getAuditLogs = async (
  params?: GetAuditLogsParams
): Promise<ApiResponse<PaginatedResponse<AuditLog>>> => {
  return request<PaginatedResponse<AuditLog>>({
    url: BASE_PATH,
    method: 'GET',
    params: params as Record<string, unknown>,
  });
};

// Get entity audit history
export const getEntityAudit = async (
  entityType: string,
  entityId: string
): Promise<ApiResponse<AuditLog[]>> => {
  return request<AuditLog[]>({
    url: `${BASE_PATH}/entities/${entityType}/${entityId}`,
    method: 'GET',
  });
};

// Get user activity
export const getUserActivity = async (
  userId: string,
  params?: { startDate?: string; endDate?: string; pageNumber?: number; pageSize?: number }
): Promise<ApiResponse<PaginatedResponse<AuditLog>>> => {
  return request<PaginatedResponse<AuditLog>>({
    url: `${BASE_PATH}/users/${userId}/activity`,
    method: 'GET',
    params: params as Record<string, unknown>,
  });
};

// Search audit logs
export const searchAuditLogs = async (
  params: SearchAuditLogsParams
): Promise<ApiResponse<PaginatedResponse<AuditLog>>> => {
  return request<PaginatedResponse<AuditLog>>({
    url: `${BASE_PATH}/search`,
    method: 'GET',
    params: params as unknown as Record<string, unknown>,
  });
};
