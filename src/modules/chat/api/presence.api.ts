import { request } from '@/core/api/axios.config';
import { API_ENDPOINTS } from '@/config/api.config';

export interface UserPresence {
  userId: string;
  isOnline: boolean;
  status: string;
  connectionCount?: number;
  checkedAt: string;
  /** @deprecated BE does not return lastSeen; use checkedAt instead */
  lastSeen?: string;
}

export interface UpdatePresenceStatusRequest {
  status: string;
}

export const presenceApi = {
  getPresence: (userId: string) =>
    request<UserPresence>({
      url: API_ENDPOINTS.presence.get(userId),
      method: 'GET',
    }),

  bulkPresence: (userIds: string[]) =>
    request<UserPresence[]>({
      url: API_ENDPOINTS.presence.bulk,
      method: 'POST',
      data: userIds,
    }),

  updateStatus: (data: UpdatePresenceStatusRequest) =>
    request<void>({
      url: API_ENDPOINTS.presence.updateStatus,
      method: 'PUT',
      data,
    }),

  // TODO: [UNCONFIRMED] The GET /api/v1/presence/online-count endpoint is not documented
  // in the BE API reference. Verify with the backend team before using in production features.
  getOnlineCount: () =>
    request<number>({
      url: API_ENDPOINTS.presence.onlineCount,
      method: 'GET',
    }),

  // TODO: [UNCONFIRMED] The GET /api/v1/presence/online-users endpoint is not documented
  // in the BE API reference. Verify with the backend team before using in production features.
  getOnlineUsers: () =>
    request<string[]>({
      url: API_ENDPOINTS.presence.onlineUsers,
      method: 'GET',
    }),
};
