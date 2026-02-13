import { request } from '@/core/api/axios.config';
import { API_ENDPOINTS } from '@/config/api.config';
import type { ApiResponse, PaginatedResponse } from '@/core/types/api.types';
import type {
  AuditLog,
  GetAuditLogsParams,
  SearchAuditLogsParams,
  CreateAuditLogRequest,
} from '../types/auditlog.types';

// Get audit logs
export const getAuditLogs = async (
  params?: GetAuditLogsParams
): Promise<ApiResponse<PaginatedResponse<AuditLog>>> => {
  return request<PaginatedResponse<AuditLog>>({
    url: API_ENDPOINTS.auditLog.search,
    method: 'GET',
    params: {
      ...params,
      query: params?.search || '',
    } as Record<string, unknown>,
  });
};

// Create audit log entry
export const createAuditLog = async (
  data: CreateAuditLogRequest
): Promise<ApiResponse<AuditLog>> => {
  return request<AuditLog>({
    url: API_ENDPOINTS.auditLog.log,
    method: 'POST',
    data,
  });
};

// Get entity audit history
export const getEntityAudit = async (
  entityType: string,
  entityId: string
): Promise<ApiResponse<AuditLog[]>> => {
  return request<AuditLog[]>({
    url: API_ENDPOINTS.auditLog.getEntityAudit(entityType, entityId),
    method: 'GET',
  });
};

// Get user activity
export const getUserActivity = async (
  userId: string,
  params?: { startDate?: string; endDate?: string; pageNumber?: number; pageSize?: number }
): Promise<ApiResponse<PaginatedResponse<AuditLog>>> => {
  return request<PaginatedResponse<AuditLog>>({
    url: API_ENDPOINTS.auditLog.getUserActivity(userId),
    method: 'GET',
    params: params as Record<string, unknown>,
  });
};

// Search audit logs
export const searchAuditLogs = async (
  params: SearchAuditLogsParams
): Promise<ApiResponse<PaginatedResponse<AuditLog>>> => {
  return request<PaginatedResponse<AuditLog>>({
    url: API_ENDPOINTS.auditLog.search,
    method: 'GET',
    params: params as unknown as Record<string, unknown>,
  });
};

// Export audit logs
export const exportAuditLogs = async (
  params: SearchAuditLogsParams
): Promise<ApiResponse<Blob>> => {
  return request<Blob>({
    url: API_ENDPOINTS.auditLog.export,
    method: 'GET',
    params: params as unknown as Record<string, unknown>,
    responseType: 'blob',
  });
};


