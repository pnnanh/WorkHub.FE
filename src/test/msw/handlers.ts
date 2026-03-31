import { http, HttpResponse } from 'msw';
import { fileHandlers } from './handlers/files.handlers';
import { notificationHandlers } from './handlers/notifications.handlers';
import { taskHandlers } from './handlers/tasks.handlers';
import { authHandlers } from './handlers/auth.handlers';
import { meetingHandlers } from './handlers/meetings.handlers';
import { calendarHandlers } from './handlers/calendar.handlers';
import { teamHandlers } from './handlers/teams.handlers';
import { organizationHandlers } from './handlers/organizations.handlers';

/**
 * MSW Handlers
 * Additional handlers for chat, users, and audit log are available
 * in the handlers/ directory and can be imported individually for specific tests.
 */
export const handlers = [
  http.get('/health', () => HttpResponse.json({ status: 'ok' })),
  ...fileHandlers,
  ...notificationHandlers,
  ...taskHandlers,
  ...authHandlers,
  ...meetingHandlers,
  ...calendarHandlers,
  ...teamHandlers,
  ...organizationHandlers,
];
