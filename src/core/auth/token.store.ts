/**
 * In-memory access token store.
 *
 * The access token is intentionally NOT persisted to localStorage or
 * sessionStorage to mitigate XSS attacks — a script that runs in the page
 * context cannot read it. Sessions are restored across page reloads via the
 * refresh token (stored in localStorage) by AuthProvider on mount.
 */

let _accessToken: string | null = null;

export const tokenStore = {
  getAccessToken: (): string | null => _accessToken,
  setAccessToken: (token: string | null): void => {
    _accessToken = token;
  },
  clear: (): void => {
    _accessToken = null;
  },
};
