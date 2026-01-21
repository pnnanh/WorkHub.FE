/**
 * API Configuration
 * Centralized configuration for API endpoints and settings
 */

export const API_CONFIG = {
  // Base URLs
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5188',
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
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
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
    changePassword: '/api/v1/auth/change-password',
    forgotPassword: '/api/v1/auth/forgot-password',
    resetPassword: '/api/v1/auth/reset-password',
  },
  users: {
    profile: (id: string) => `/api/v1/users/${id}`,
    updateProfile: (id: string) => `/api/v1/users/${id}/profile`,
    deactivate: (id: string) => `/api/v1/users/${id}`,
    activate: (id: string) => `/api/v1/users/${id}/activate`,
    list: '/api/v1/users',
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
  },
  tasks: {
    create: '/api/v1/tasks',
    get: (id: string) => `/api/v1/tasks/${id}`,
    update: (id: string) => `/api/v1/tasks/${id}`,
    assign: (id: string) => `/api/v1/tasks/${id}/assign`,
    changeStatus: (id: string) => `/api/v1/tasks/${id}/status`,
    addComment: (id: string) => `/api/v1/tasks/${id}/comments`,
    updateComment: (id: string, commentId: string) =>
      `/api/v1/tasks/${id}/comments/${commentId}`,
    deleteComment: (id: string, commentId: string) =>
      `/api/v1/tasks/${id}/comments/${commentId}`,
    addChecklist: (id: string) => `/api/v1/tasks/${id}/checklist`,
    toggleChecklistItem: (id: string, itemId: string) =>
      `/api/v1/tasks/${id}/checklist/${itemId}/toggle`,
    addReminder: (id: string) => `/api/v1/tasks/${id}/reminder`,
    deleteReminder: (id: string) => `/api/v1/tasks/${id}/reminder`,
    list: '/api/v1/tasks',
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
  },
  meetings: {
    create: '/api/v1/meetings',
    addAttendee: (id: string) => `/api/v1/meetings/${id}/attendees`,
    removeAttendee: (id: string, userId: string) =>
      `/api/v1/meetings/${id}/attendees/${userId}`,
    reschedule: (id: string) => `/api/v1/meetings/${id}/reschedule`,
    start: (id: string) => `/api/v1/meetings/${id}/start`,
    end: (id: string) => `/api/v1/meetings/${id}/end`,
    addMinutes: (id: string) => `/api/v1/meetings/${id}/minutes`,
    addAgenda: (id: string) => `/api/v1/meetings/${id}/agenda`,
    respond: (id: string) => `/api/v1/meetings/${id}/response`,
    cancel: (id: string) => `/api/v1/meetings/${id}/cancel`,
    get: (id: string) => `/api/v1/meetings/${id}`,
    list: '/api/v1/meetings',
  },
  chat: {
    createRoom: '/api/v1/chat/rooms',
    sendMessage: (id: string) => `/api/v1/chat/rooms/${id}/messages`,
    editMessage: (id: string) => `/api/v1/chat/messages/${id}`,
    deleteMessage: (id: string) => `/api/v1/chat/messages/${id}`,
    addMember: (id: string) => `/api/v1/chat/rooms/${id}/members`,
    removeMember: (id: string, userId: string) =>
      `/api/v1/chat/rooms/${id}/members/${userId}`,
    getHistory: (id: string) => `/api/v1/chat/rooms/${id}/messages`,
  },
  notifications: {
    send: '/api/v1/notifications/send',
    list: '/api/v1/notifications',
    markAsRead: (id: string) => `/api/v1/notifications/${id}/read`,
    markMultipleRead: '/api/v1/notifications/read',
    markAllAsRead: '/api/v1/notifications/read-all',
    delete: (id: string) => `/api/v1/notifications/${id}`,
    unreadCount: '/api/v1/notifications/unread-count',
  },
  files: {
    upload: '/api/v1/files/upload',
    download: (id: string) => `/api/v1/files/${id}/download`,
    getMetadata: (id: string) => `/api/v1/files/${id}`,
    list: '/api/v1/files',
    delete: (id: string) => `/api/v1/files/${id}`,
    getEntityFiles: (type: string, id: string) => `/api/v1/files/entity/${type}/${id}`,
  },
  auditLog: {
    log: '/api/v1/audit',
    getEntityAudit: (type: string, id: string) => `/api/v1/audit/entities/${type}/${id}`,
    getUserActivity: (userId: string) => `/api/v1/audit/users/${userId}/activity`,
    search: '/api/v1/audit/search',
  },
} as const;

export default API_CONFIG;
