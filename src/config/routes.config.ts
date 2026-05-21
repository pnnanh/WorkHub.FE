/**
 * Route Configuration
 * All application routes defined in one place
 */

export const ROUTES = {
  // Public routes
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_EMAIL: '/verify-email',

  // Dashboard
  DASHBOARD: '/dashboard',

  // User routes
  PROFILE: '/profile',
  USERS: '/users',
  USER_DETAIL: '/users/:id',

  // Organization routes
  ORGANIZATIONS: '/organizations',
  ORGANIZATION_DETAIL: '/organizations/:id',
  ORGANIZATION_SETTINGS: '/organizations/:id/settings',
  INVITATION_RESPONSE: '/invitations/:organizationId/:inviteId',

  // Team routes
  TEAMS: '/teams',
  TEAM_DETAIL: '/teams/:id',

  // Task routes
  TASKS: '/tasks',
  TASK_DETAIL: '/tasks/:id',
  MY_TASKS: '/tasks/my-tasks',

  // Calendar routes
  CALENDAR: '/calendar',
  CALENDAR_EVENT_DETAIL: '/calendar/:id',

  // Meeting routes
  MEETINGS: '/meetings',
  MEETING_DETAIL: '/meetings/:id',

  // Chat routes
  CHAT: '/chat',
  CHAT_ROOM: '/chat/:roomId',

  // Notifications
  NOTIFICATIONS: '/notifications',

  // Files
  FILES: '/files',

  // Audit Log
  AUDIT_LOG: '/audit-log',

  // Settings
  SETTINGS: '/settings',

  // Admin hub
  ADMIN: '/admin',

  // System
  SYSTEM_HEALTH: '/system/health',
  UI_COMPONENTS_DEMO: '/system/ui-components-demo',

  // Error pages
  NOT_FOUND: '/404',
  UNAUTHORIZED: '/401',
  FORBIDDEN: '/403',
  SERVER_ERROR: '/500',
} as const;

/**
 * Helper function to build dynamic routes
 */
export const buildRoute = (route: string, params: Record<string, string | number>): string => {
  let path = route;
  Object.entries(params).forEach(([key, value]) => {
    path = path.replace(`:${key}`, String(value));
  });
  return path;
};

/**
 * Public routes that don't require authentication
 */
export const PUBLIC_ROUTES = [
  ROUTES.LOGIN,
  ROUTES.REGISTER,
  ROUTES.FORGOT_PASSWORD,
  ROUTES.RESET_PASSWORD,
  ROUTES.VERIFY_EMAIL,
  ROUTES.NOT_FOUND,
  ROUTES.UNAUTHORIZED,
  ROUTES.FORBIDDEN,
  ROUTES.SERVER_ERROR,
] as const;

/**
 * Routes that should redirect to dashboard if user is already authenticated
 */
export const AUTH_ROUTES = [
  ROUTES.LOGIN,
  ROUTES.REGISTER,
  ROUTES.FORGOT_PASSWORD,
] as const;

export default ROUTES;
