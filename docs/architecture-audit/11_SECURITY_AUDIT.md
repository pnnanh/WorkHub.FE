# WorkHub.FE — Security Audit

**Document Version:** 1.0  
**Scope:** Token security, XSS mitigation, route authorization, data persistence, API security, identified risks

---

## 1. Security Architecture Overview

WorkHub.FE implements a **defense-in-depth** security approach with multiple layers:

1. **Token Security** — Access token never stored in DOM-accessible storage
2. **Route Authorization** — Two-layer guard (auth + role)
3. **Data Persistence Safety** — Sensitive query data never cached in localStorage
4. **API Security** — Bearer token on all requests, org context header
5. **Session Management** — Automatic timeout + server-side logout
6. **Input Validation** — zod schema validation on all forms

---

## 2. Authentication Security

### 2.1 Access Token — In-Memory Storage ✅ EXCELLENT

**Source:** [`src/core/auth/token.store.ts`]

```typescript
let _accessToken: string | null = null
```

**Security Properties:**

- Never written to `localStorage`, `sessionStorage`, or `document.cookie`
- Inaccessible via `document.getElementById` or DOM APIs
- Not accessible by injected scripts (XSS scripts cannot steal it)
- Lost on page refresh → refresh token used to obtain new one

This is the **industry best practice** for XSS-resilient token storage in SPAs.

**Risk mitigated:** An XSS attacker who injects script cannot exfiltrate the access token.

### 2.2 Refresh Token — localStorage ⚠️ NECESSARY RISK

**Storage key:** `workhub_refresh_token`

**Security Properties:**

- Accessible by any JavaScript on the page (XSS risk)
- Necessary for session persistence across page reloads
- Short-lived by design (server should expire after use)
- Server invalidates on logout

**Accepted risk rationale:** Without localStorage persistence, users must re-authenticate on every page reload. This is an accepted trade-off in most production SPAs. The access token (the more sensitive token) is protected in-memory.

**Mitigation:** HttpOnly cookies for refresh tokens would be more secure, but require backend changes. Consider as a future security hardening task.

### 2.3 User Profile in localStorage ⚠️ LOW RISK

**Source:** [`src/core/auth/auth.service.ts`]

```typescript
// saveUser() writes to localStorage for "quick checks"
localStorage.setItem('workhub_user', JSON.stringify(user))
```

**Risk:** User profile data (name, email, roles) is in localStorage.

**Mitigating factors:**

- Profile data is not used for authorization decisions (auth comes from AuthContext, populated via `/users/me`)
- Not relied on for actual auth state
- Cleared on logout

**Recommendation:** Remove this localStorage write as it's not used for auth state. The profile is fetched fresh via `/users/me` on session restore. See `12_TECHNICAL_DEBT.md` Item #7.

---

## 3. API Security

### 3.1 Bearer Token Attachment ✅

Every outgoing Axios request includes the access token:

```typescript
config.headers.Authorization = `Bearer ${tokenStore.getAccessToken()}`
```

If no token available (not logged in), the header is absent — not an empty string.

### 3.2 Organization Context Header ✅

```typescript
const orgId = useUserStore.getState().activeOrganizationId
if (orgId) config.headers['X-Organization-Id'] = orgId
```

The backend can scope all responses to the active organization. This prevents data leakage across organization boundaries.

### 3.3 GraphQL Auth Link ✅

```typescript
const authLink = setContext((_, { headers }) => ({
  headers: { ...headers, Authorization: `Bearer ${tokenStore.getAccessToken()}` },
}))
```

GraphQL requests also carry the bearer token via Apollo's auth link.

### 3.4 SignalR Auth ✅

```typescript
.withUrl(hubPath, {
  accessTokenFactory: () => tokenStore.getAccessToken() ?? '',
})
```

SignalR connections include the access token in the connection handshake.

### 3.5 Token Refresh — Race Condition Prevention ✅

```typescript
// Single shared promise prevents duplicate refresh calls
if (!_refreshPromise) {
  _refreshPromise = authService.refreshToken().finally(() => {
    _refreshPromise = null
  })
}
await _refreshPromise
```

Prevents multiple concurrent refresh requests when several API calls simultaneously receive a 401.

---

## 4. Route Authorization

### 4.1 Two-Layer Route Guards ✅

**Layer 1 — Authentication:**

```tsx
if (!isAuthenticated) return <Navigate to="/login" />
```

**Layer 2 — Role Authorization:**

```tsx
if (requiredRoles && !user.roles.some((r) => requiredRoles.includes(r))) {
  return <Navigate to="/403" />
}
```

### 4.2 Admin Routes Protection ✅

Admin-only routes are double-protected:

1. `PrivateRoute` (authentication check)
2. `PrivateRoute requiredRoles={['Admin']}` (role check)

Routes: `/admin`, `/users`, `/users/:id`, `/organizations`, `/organizations/:id/settings`, `/audit-log`, `/system/health`, `/system/ui-components-demo`

### 4.3 Session Loading Guard ✅

```tsx
if (isLoading) return <LoadingSpinner />
```

During session restore, routes show a spinner rather than flashing the login page. This prevents a brief unauthorized navigation state.

---

## 5. Data Persistence Security

### 5.1 React Query — Selective Persistence ✅ EXCELLENT

```typescript
// PERSISTED (non-sensitive):
['preferences', ...]  // UI preferences only
['theme', ...]        // Color theme
['ui', ...]           // UI settings

// NEVER PERSISTED:
['tasks', ...]        // Work data
['chat', ...]         // Message content
['users', ...]        // User profiles
['organization', ...] // Org data
['files', ...]        // File metadata
['audit', ...]        // Audit records
['notifications', ...]// Personal notifications
['calendar', ...]     // Calendar events
['meetings', ...]     // Meeting data
```

**Security impact:** A second user on the same machine cannot access the previous user's work data from localStorage.

### 5.2 Logout Cache Clearing ✅

```typescript
// On logout:
queryClient.clear() // Clears entire React Query cache from memory
// localStorage persisted cache is also cleared on next mount via dehydration
```

---

## 6. Session Security

### 6.1 Automatic Session Timeout ✅

30-minute inactivity timeout via `useSessionTimeout`:

- Monitors: `mousedown`, `keydown`, `touchstart`, `scroll`
- On timeout: full logout flow (server + client)

### 6.2 Server-Side Logout ✅

```typescript
// Logout sends credentials to server for token invalidation
POST /auth/logout { userId, refreshToken, accessToken }
```

The server invalidates the refresh token, preventing reuse even if the token was extracted.

### 6.3 Session Expiry Event ✅

```typescript
window.dispatchEvent(new Event('auth:session-expired'))
// AuthProvider: handles → logout → navigate to /login
```

When the Axios interceptor detects that token refresh has failed, it dispatches a global event that the AuthProvider catches, triggering a clean logout regardless of current page.

---

## 7. Input Validation Security

### 7.1 zod Schema Validation ✅

All forms validated by zod schemas before submission:

- Auth forms: login, register, forgot-password, reset-password
- Task forms: create/edit task
- Other feature forms

```typescript
// Example: login form validation
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})
```

Client-side validation provides immediate feedback. Server-side validation is the authoritative security control.

### 7.2 Server Validation Error Mapping ✅

```typescript
// useApiFormErrors maps server validation errors → form fields
mapErrors(error.details, setError)
// Shows: "Email already in use" under the email field
```

---

## 8. Security Risks Register

### Risk 1: Refresh Token in localStorage

**Severity:** Medium  
**CVE category:** Token theft via XSS  
**Description:** The refresh token is in localStorage, accessible by any JS executing on the page.  
**Mitigating factors:** Access token (used for API calls) is in-memory; refresh token has limited lifetime; server invalidates on logout.  
**Recommended fix:** HttpOnly cookie for refresh token (backend change required)

### Risk 2: User Profile in localStorage

**Severity:** Low  
**Description:** `authService.saveUser()` writes profile (name, email, roles) to localStorage.  
**Mitigating factors:** Not used for auth decisions; cleared on logout.  
**Recommended fix:** Remove `saveUser()` call — profile loaded fresh from `/users/me` on session restore.

### Risk 3: ChatHub Singleton Not Destroyed on Logout

**Severity:** Medium  
**Description:** `chatHub` is a module-level singleton. On logout, the old user's WebSocket connection may persist.  
**Mitigating factors:** Server will reject messages from invalid tokens; connection would error out.  
**Recommended fix:** Add `chatHub.stop()` to logout flow.

### Risk 4: tokenStore Module-Level State

**Severity:** Low  
**Description:** `tokenStore` uses a module-level variable, not React state. In test environments, the token can bleed between test cases if not explicitly cleared.  
**Mitigating factors:** Only affects testing, not production security.  
**Recommended fix:** Export `clearAll()` utility for test teardown; or use a factory pattern.

### Risk 5: useNotificationHub Profile Race

**Severity:** Low  
**Description:** `useNotificationHub` reads `userStore.profile?.id` which can be null on first mount before session restore completes.  
**Risk:** Hub may not join user group immediately → delayed notification delivery on first login.  
**Recommended fix:** Read from `authContext.user.id` instead, which is only non-null after auth resolves.

### Risk 6: Fake Progress Bar Security Theater

**Severity:** Low (UX concern)  
**Description:** Not a security risk per se, but misleading UX.

---

## 9. Security Controls Checklist

| Control                       | Status           | Notes                        |
| ----------------------------- | ---------------- | ---------------------------- |
| Access token in-memory        | ✅ Implemented   | `core/auth/token.store.ts`   |
| Refresh token in localStorage | ⚠️ Accepted risk | Consider HttpOnly cookie     |
| Auth headers on all requests  | ✅ Implemented   | Axios + Apollo + SignalR     |
| Token refresh race prevention | ✅ Implemented   | `_refreshPromise` singleton  |
| Role-based route guards       | ✅ Implemented   | `PrivateRoute requiredRoles` |
| Session timeout               | ✅ Implemented   | 30-min inactivity            |
| Server-side logout            | ✅ Implemented   | Token invalidation           |
| Sensitive data not persisted  | ✅ Implemented   | Selective cache persistence  |
| zod form validation           | ✅ Implemented   | All auth + feature forms     |
| X-Organization-Id scoping     | ✅ Implemented   | Axios request interceptor    |
| ErrorBoundary                 | ✅ Implemented   | Router-level boundary        |
| Org access revocation event   | ✅ Implemented   | `auth:org-access-denied`     |
| Access token expiry refresh   | ✅ Implemented   | 401 interceptor → refresh    |
| User profile in localStorage  | ⚠️ Should remove | Low risk but unnecessary     |
| ChatHub lifecycle on logout   | ❌ Missing       | Should call `chatHub.stop()` |

---

## 10. OWASP Top 10 Mapping

| OWASP Risk                     | Status          | Notes                                     |
| ------------------------------ | --------------- | ----------------------------------------- |
| A01: Broken Access Control     | ✅ Mitigated    | PrivateRoute + role guards + server-side  |
| A02: Cryptographic Failures    | ✅ N/A Frontend | Token handled securely in-memory          |
| A03: Injection                 | ✅ Mitigated    | zod validation, no SQL/template injection |
| A04: Insecure Design           | ✅ Good         | Security-first token strategy             |
| A05: Security Misconfiguration | ✅ Good         | SW only in prod+secure context            |
| A06: Vulnerable Components     | ⚠️ Monitor      | rxjs unused — audit dependencies          |
| A07: Auth & Session Failures   | ✅ Mitigated    | Refresh, timeout, logout flows            |
| A08: Software Integrity        | ✅ Good         | Vite build with content hashing           |
| A09: Logging & Monitoring      | ✅ Partial      | PerformanceMonitor; audit log module      |
| A10: SSRF                      | ✅ N/A Frontend | Client-side SPA; no server-side requests  |
