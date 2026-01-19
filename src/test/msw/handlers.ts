import { http, HttpResponse } from 'msw';
import { fileHandlers } from './handlers/files.handlers';
import { notificationHandlers } from './handlers/notifications.handlers';

/**
 * MSW Handlers
 * Note: Additional handlers for auth, organizations, teams, tasks, calendar, meetings,
 * chat, users, and audit log are available in the handlers/ directory but excluded
 * from build to avoid type errors. They can be imported individually for specific tests.
 */
export const handlers = [
  http.get('/health', () => HttpResponse.json({ status: 'ok' })),
  ...fileHandlers,
  ...notificationHandlers,
];
