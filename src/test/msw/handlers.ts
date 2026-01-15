import { http, HttpResponse } from 'msw';
import { fileHandlers } from './handlers/files.handlers';
import { notificationHandlers } from './handlers/notifications.handlers';

export const handlers = [
  http.get('/health', () => HttpResponse.json({ status: 'ok' })),
  ...fileHandlers,
  ...notificationHandlers,
];
