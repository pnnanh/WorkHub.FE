import { request } from '@/core/api/axios.config';
import { API_ENDPOINTS } from '@/config/api.config';
import type { ApiResponse } from '@/core/types/api.types';

export interface HealthStatus {
    status: string;
    details?: Record<string, unknown>;
}

export const systemApi = {
    getHealth: (): Promise<ApiResponse<HealthStatus>> =>
        request<HealthStatus>({
            url: API_ENDPOINTS.system.health,
            method: 'GET',
        }),

    getLiveness: (): Promise<ApiResponse<string>> =>
        request<string>({
            url: API_ENDPOINTS.system.live,
            method: 'GET',
        }),

    getReadiness: (): Promise<ApiResponse<string>> =>
        request<string>({
            url: API_ENDPOINTS.system.ready,
            method: 'GET',
        }),

    getMetrics: (): Promise<ApiResponse<unknown>> =>
        request<unknown>({
            url: API_ENDPOINTS.system.metrics,
            method: 'GET',
        }),
};
