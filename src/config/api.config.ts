/**
 * API Configuration
 * Centralized configuration for API endpoints and settings
 */

// Warn at startup if the API base URL is missing in non-development deployments.
if (import.meta.env.MODE !== 'development' && !import.meta.env.VITE_API_BASE_URL) {
  console.warn(
    '[WorkHub] VITE_API_BASE_URL is not set. All API calls will use relative URLs, ' +
    'which will fail in cross-origin or subdomain deployments.'
  );
}

export const API_CONFIG = {
  // Base URLs
  // In dev mode with proxy: empty string for relative URLs
  // In production: must be set via VITE_API_BASE_URL environment variable
  BASE_URL: import.meta.env.VITE_API_BASE_URL || (import.meta.env.MODE === 'development' ? '' : ''),
  API_VERSION: 'v1',
  // Endpoints
  get API_BASE() {
    return `${this.BASE_URL}/api/${this.API_VERSION}`;
  },

  // SignalR Hubs
  get CHAT_HUB_URL() {
    return `${this.BASE_URL}/hubs/chat`;
  },
  get NOTIFICATION_HUB_URL() {
    return `${this.BASE_URL}/hubs/notifications`;
  },

  // Timeouts (in milliseconds)
  TIMEOUT: 30000, // 30 seconds

  // Retry settings
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000, // 1 second

  // File upload
  MAX_FILE_SIZE: 50 * 1024 * 1024, // 50MB — matches BE RequestSizeLimit
  ALLOWED_FILE_TYPES: [
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ],
} as const;

export const HubPaths = {
  CHAT: '/hubs/chat',
  NOTIFICATIONS: '/hubs/notifications',
} as const;

export const API_ENDPOINTS = {
  auth: {
    register: '/api/v1/auth/register',
    login: '/api/v1/auth/login',
    refresh: '/api/v1/auth/refresh',
    logout: '/api/v1/auth/logout',
    verifyEmail: '/api/v1/auth/verify-email',
    resendVerification: '/api/v1/auth/resend-verification',
    verificationStatus: '/api/v1/auth/verification-status',
    permissions: '/api/v1/auth/permissions',
    changePassword: '/api/v1/auth/change-password',
    forgotPassword: '/api/v1/auth/forgot-password',
    resetPassword: '/api/v1/auth/reset-password',
  },
  users: {
    me: '/api/v1/users/me',
    profile: (id: string) => `/api/v1/users/${id}`,
    updateProfile: (id: string) => `/api/v1/users/${id}/profile`,
    deactivate: (id: string) => `/api/v1/users/${id}/deactivate`,
    activate: (id: string) => `/api/v1/users/${id}/activate`,
    suspend: (id: string) => `/api/v1/users/${id}/suspend`,
    list: '/api/v1/users',
    search: '/api/v1/users/search',
    myPermissions: '/api/v1/users/me/permissions',
    updatePreferences: '/api/v1/users/preferences',
    getPreferences: (id: string) => `/api/v1/users/${id}/preferences`,
  },
  organizations: {
    create: '/api/v1/organizations',
    update: (id: string) => `/api/v1/organizations/${id}`,
    get: (id: string) => `/api/v1/organizations/${id}`,
    list: '/api/v1/organizations',
    addMember: (id: string) => `/api/v1/organizations/${id}/members`,
    removeMember: (id: string, userId: string) =>
      `/api/v1/organizations/${id}/members/${userId}`,
    updateRole: (id: string, userId: string) =>
      `/api/v1/organizations/${id}/members/${userId}/role`,
    members: (id: string) => `/api/v1/organizations/${id}/members`,
    archive: (id: string) => `/api/v1/organizations/${id}`,
    // New endpoints
    transferOwnership: (id: string) => `/api/v1/organizations/${id}/transfer-ownership`,
    bulkInvite: (id: string) => `/api/v1/organizations/${id}/invite`,
    invitations: (id: string) => `/api/v1/organizations/${id}/invitations`,
    cancelInvitation: (id: string, inviteId: string) =>
      `/api/v1/organizations/${id}/invitations/${inviteId}`,
    resendInvitation: (id: string, inviteId: string) =>
      `/api/v1/organizations/${id}/invitations/${inviteId}/resend`,
    acceptInvitation: (id: string, inviteId: string) =>
      `/api/v1/organizations/${id}/invitations/${inviteId}/accept`,
    declineInvitation: (id: string, inviteId: string) =>
      `/api/v1/organizations/${id}/invitations/${inviteId}/decline`,
    statistics: (id: string) => `/api/v1/organizations/${id}/statistics`,
  },
  teams: {
    create: '/api/v1/teams',
    get: (id: string) => `/api/v1/teams/${id}`,
    update: (id: string) => `/api/v1/teams/${id}`,
    list: '/api/v1/teams',
    addMember: (id: string) => `/api/v1/teams/${id}/members`,
    removeMember: (id: string, userId: string) => `/api/v1/teams/${id}/members/${userId}`,
    transferLead: (id: string) => `/api/v1/teams/${id}/lead`,
    members: (id: string) => `/api/v1/teams/${id}/members`,
    archive: (id: string) => `/api/v1/teams/${id}`,
    // New endpoints
    unarchive: (id: string) => `/api/v1/teams/${id}/unarchive`,
    statistics: (id: string) => `/api/v1/teams/${id}/statistics`,
    search: '/api/v1/teams/search',
  },
  tasks: {
    create: '/api/v1/tasks',
    get: (id: string) => `/api/v1/tasks/${id}`,
    update: (id: string) => `/api/v1/tasks/${id}`,
    assign: (id: string) => `/api/v1/tasks/${id}/assign`,
    unassign: (id: string) => `/api/v1/tasks/${id}/unassign`,
    changeStatus: (id: string) => `/api/v1/tasks/${id}/status`,
    complete: (id: string) => `/api/v1/tasks/${id}/complete`,
    addComment: (id: string) => `/api/v1/tasks/${id}/comments`,
    getComments: (id: string) => `/api/v1/tasks/${id}/comments`,
    updateComment: (id: string, commentId: string) =>
      `/api/v1/tasks/${id}/comments/${commentId}`,
    deleteComment: (id: string, commentId: string) =>
      `/api/v1/tasks/${id}/comments/${commentId}`,
    addChecklist: (id: string) => `/api/v1/tasks/${id}/checklist`,
    toggleChecklistItem: (id: string, itemId: string) =>
      `/api/v1/tasks/${id}/checklist/${itemId}/toggle`,
    deleteChecklistItem: (id: string, itemId: string) =>
      `/api/v1/tasks/${id}/checklist/${itemId}`,
    reorderChecklist: (id: string) => `/api/v1/tasks/${id}/checklist/reorder`,
    getLabels: (id: string) => `/api/v1/tasks/${id}/labels`,
    addLabel: (id: string) => `/api/v1/tasks/${id}/labels`,
    removeLabel: (id: string, labelId: string) => `/api/v1/tasks/${id}/labels/${labelId}`,
    addReminder: (id: string) => `/api/v1/tasks/${id}/reminder`,
    deleteReminder: (id: string) => `/api/v1/tasks/${id}/reminder`,
    list: '/api/v1/tasks',
    my: '/api/v1/tasks/my',
    delete: (id: string) => `/api/v1/tasks/${id}`,
    search: '/api/v1/tasks/search',
    overdue: '/api/v1/tasks/overdue',
    statistics: '/api/v1/tasks/statistics',
    history: (id: string) => `/api/v1/tasks/${id}/history`,
    duplicate: (id: string) => `/api/v1/tasks/${id}/duplicate`,
    reopen: (id: string) => `/api/v1/tasks/${id}/reopen`,
    bulkUpdateStatus: '/api/v1/tasks/bulk/status',
    bulkAssign: '/api/v1/tasks/bulk/assign',
    bulkCancel: '/api/v1/tasks/bulk/cancel',
    // POST /tasks/bulk/delete avoids DELETE+body which may be stripped by proxies (RFC 7231).
    bulkDelete: '/api/v1/tasks/bulk/delete',
    blockers: (id: string) => `/api/v1/tasks/${id}/blockers`,
    blocker: (taskId: string, blockerTaskId: string) =>
      `/api/v1/tasks/${taskId}/blockers/${blockerTaskId}`,
    getAttachments: (id: string) => `/api/v1/tasks/${id}/attachments`,
    addAttachment: (id: string) => `/api/v1/tasks/${id}/attachments`,
  },
  calendar: {
    createEvent: '/api/v1/calendar/events',
    updateEvent: (id: string) => `/api/v1/calendar/events/${id}`,
    deleteEvent: (id: string) => `/api/v1/calendar/events/${id}`,
    addAttendee: (id: string) => `/api/v1/calendar/events/${id}/attendees`,
    removeAttendee: (id: string, userId: string) =>
      `/api/v1/calendar/events/${id}/attendees/${userId}`,
    getCalendar: '/api/v1/calendar',
    getEvent: (id: string) => `/api/v1/calendar/events/${id}`,
    suggestTimes: '/api/v1/calendar/suggest-times',
    markLeave: '/api/v1/calendar/leave',
    // New endpoints
    respondToEvent: (id: string) => `/api/v1/calendar/events/${id}/respond`,
    deleteOccurrence: (id: string) => `/api/v1/calendar/events/${id}/occurrences/cancel`,
    deleteSeries: (id: string) => `/api/v1/calendar/events/${id}/series`,
    getAttendees: (id: string) => `/api/v1/calendar/events/${id}/attendees`,
    conflictCheck: '/api/v1/calendar/conflict-check',
    availability: '/api/v1/calendar/availability',
  },
  meetings: {
    create: '/api/v1/meetings',
    get: (id: string) => `/api/v1/meetings/${id}`,
    update: (id: string) => `/api/v1/meetings/${id}`,
    list: '/api/v1/meetings',
    search: '/api/v1/meetings/search',
    upcoming: '/api/v1/meetings/upcoming',
    addAttendee: (id: string) => `/api/v1/meetings/${id}/attendees`,
    removeAttendee: (id: string, userId: string) =>
      `/api/v1/meetings/${id}/attendees/${userId}`,
    getAttendees: (id: string) => `/api/v1/meetings/${id}/attendees`,
    reschedule: (id: string) => `/api/v1/meetings/${id}/reschedule`,
    start: (id: string) => `/api/v1/meetings/${id}/start`,
    end: (id: string) => `/api/v1/meetings/${id}/end`,
    addMinutes: (id: string) => `/api/v1/meetings/${id}/minutes`,
    updateMinutes: (id: string) => `/api/v1/meetings/${id}/minutes`,
    // addNotes maps to the /minutes endpoint — the BE does not have a separate notes concept.
    addNotes: (id: string) => `/api/v1/meetings/${id}/minutes`,
    addAgenda: (id: string) => `/api/v1/meetings/${id}/agenda`,
    getAgenda: (id: string) => `/api/v1/meetings/${id}/agenda`,
    updateAgenda: (id: string, itemId: string) => `/api/v1/meetings/${id}/agenda/${itemId}`,
    deleteAgenda: (id: string, itemId: string) => `/api/v1/meetings/${id}/agenda/${itemId}`,
    respond: (id: string) => `/api/v1/meetings/${id}/respond`,
    cancel: (id: string) => `/api/v1/meetings/${id}/cancel`,
  },
  chat: {
    createRoom: '/api/v1/chat/rooms',
    getRooms: '/api/v1/chat/rooms',
    getRoom: (id: string) => `/api/v1/chat/rooms/${id}`,
    updateRoom: (id: string) => `/api/v1/chat/rooms/${id}`,
    deleteRoom: (id: string) => `/api/v1/chat/rooms/${id}`,
    muteRoom: (id: string) => `/api/v1/chat/rooms/${id}/mute`,
    unmuteRoom: (id: string) => `/api/v1/chat/rooms/${id}/mute`,
    transferCreator: (id: string) => `/api/v1/chat/rooms/${id}/transfer-creator`,
    sendMessage: (id: string) => `/api/v1/chat/rooms/${id}/messages`,
    getHistory: (id: string) => `/api/v1/chat/rooms/${id}/messages`,
    getThreadReplies: (id: string, parentId: string) => `/api/v1/chat/rooms/${id}/messages/${parentId}/replies`,
    getPinnedMessages: (id: string) => `/api/v1/chat/rooms/${id}/pinned`,
    searchMessages: (id: string) => `/api/v1/chat/rooms/${id}/search`,
    editMessage: (id: string) => `/api/v1/chat/messages/${id}`,
    deleteMessage: (id: string) => `/api/v1/chat/messages/${id}`,
    pinMessage: (id: string) => `/api/v1/chat/messages/${id}/pin`,
    unpinMessage: (id: string) => `/api/v1/chat/messages/${id}/pin`,
    reactToMessage: (id: string) => `/api/v1/chat/messages/${id}/react`,
    addMember: (id: string) => `/api/v1/chat/rooms/${id}/members`,
    removeMember: (id: string, userId: string) =>
      `/api/v1/chat/rooms/${id}/members/${userId}`,
    getMembers: (id: string) => `/api/v1/chat/rooms/${id}/members`,
    changeMemberRole: (id: string, userId: string) =>
      `/api/v1/chat/rooms/${id}/members/${userId}/role`,
    leaveRoom: (id: string) => `/api/v1/chat/rooms/${id}/leave`,
    markRead: (id: string) => `/api/v1/chat/rooms/${id}/read`,
    removeReaction: (id: string) => `/api/v1/chat/messages/${id}/react`,
  },
  presence: {
    get: (userId: string) => `/api/v1/users/presence/${userId}`,
    bulk: '/api/v1/users/presence/bulk',
    updateStatus: '/api/v1/users/presence/status',
    onlineCount: '/api/v1/users/presence/online/count',
    onlineUsers: '/api/v1/users/presence/online/users',
  },
  notifications: {
    list: '/api/v1/notifications',
    markAsRead: (id: string) => `/api/v1/notifications/${id}/read`,
    markAllAsRead: '/api/v1/notifications/read-all',
    delete: (id: string) => `/api/v1/notifications/${id}`,
    clear: '/api/v1/notifications/clear',
    unreadCount: '/api/v1/notifications/unread-count',
    // New endpoints
    updateSettings: '/api/v1/notifications/settings',
    getSettings: (userId: string) => `/api/v1/notifications/settings/${userId}`,
    statistics: '/api/v1/notifications/statistics',
    stream: '/api/v1/notifications/stream',
  },
  files: {
    upload: '/api/v1/files/upload',
    download: (id: string) => `/api/v1/files/${id}/download`,
    getUrl: (id: string) => `/api/v1/files/${id}/url`,
    getMetadata: (id: string) => `/api/v1/files/${id}`,
    updateMetadata: (id: string) => `/api/v1/files/${id}`,
    list: '/api/v1/files',
    recent: '/api/v1/files/recent',
    delete: (id: string) => `/api/v1/files/${id}`,
    share: (id: string) => `/api/v1/files/${id}/share`,
    getEntityFiles: (type: string, id: string) => `/api/v1/files/entity/${type}/${id}`,
    statistics: '/api/v1/files/statistics',
  },
  auditLog: {
    // 'log' endpoint removed — audit entries are written server-side only.
    getEntityAudit: (type: string, id: string) => `/api/v1/audit/entities/${type}/${id}`,
    getUserActivity: (userId: string) => `/api/v1/audit/users/${userId}/activity`,
    search: '/api/v1/audit/search',
    export: '/api/v1/audit/export',
  },
  system: {
    health: '/health',
    live: '/health/live',
    ready: '/health/ready',
    metrics: '/api/v1/metrics',
  },
} as const;

export default API_CONFIG;
