/**
 * SSE-based notification stream — DISABLED.
 *
 * The backend does not expose a /notifications/stream SSE endpoint.
 * The previous implementation passed the access token as a URL query parameter
 * (?access_token=...) which leaks credentials into server logs and browser history.
 *
 * Real-time notifications are delivered via the SignalR hub (useNotificationHub).
 * This hook is kept as a no-op stub to avoid breaking any future import sites.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const useNotificationStream = (_enabled = true) => {
  return { disconnect: () => undefined };
};
