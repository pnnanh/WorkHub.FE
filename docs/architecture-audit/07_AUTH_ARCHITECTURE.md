# WorkHub.FE — Authentication Architecture

**Document Version:** 1.0  
**Scope:** Token storage strategy, auth context, session restore, login/logout flows, axios interceptors, route guards

---

## 1. Auth Architecture Overview

WorkHub.FE implements a **security-first dual-token authentication** architecture:

| Token         | Storage                                  | Rationale                                                       |
| ------------- | ---------------------------------------- | --------------------------------------------------------------- |
| Access Token  | **In-memory only** (`tokenStore`)        | Never touches DOM storage; XSS-proof                            |
| Refresh Token | `localStorage` (`workhub_refresh_token`) | Necessary for session persistence across reloads                |
| User Profile  | `localStorage` (`workhub_user`)          | Written on login for quick checks; NOT relied on for auth state |

The access token is stored in a module-level variable (`_accessToken`) — never in localStorage, sessionStorage, or cookies. This is the industry best practice for XSS mitigation in SPAs.

---

## 2. Token Store

**Source:** [`src/core/auth/token.store.ts`]

```typescript
// Module-level variable — in-memory only
let _accessToken: string | null = null

export const tokenStore = {
  getAccessToken: () => _accessToken,
  setAccessToken: (token: string) => {
    _accessToken = token
  },
  clearAccessToken: () => {
    _accessToken = null
  },
}
```

**Characteristics:**

- Not React state — not aware of React re-renders
- Not observable — no subscribers
- Accessed synchronously in Axios interceptor and Apollo auth link
- Cleared on logout or session expiry

**⚠️ Testability concern:** Module-level mutable state requires explicit reset between tests. See `12_TECHNICAL_DEBT.md` Item #4.

---

## 3. Auth Service

**Source:** [`src/core/auth/auth.service.ts`]

The auth service provides imperative auth operations:

```typescript
class AuthService {
  // Check if a session can be restored
  hasStoredSession(): boolean {
    return !!localStorage.getItem('workhub_refresh_token')
  }

  async login(
    credentials: LoginCredentials
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const response = await request<AuthResponse>({
      method: 'POST',
      url: '/auth/login',
      data: credentials,
    })

    if (response.isSuccess) {
      tokenStore.setAccessToken(response.value.accessToken) // In memory
      localStorage.setItem('workhub_refresh_token', response.value.refreshToken)
      this.saveUser(response.value.user) // ⚠️ writes to localStorage
    }
    return response.value
  }

  async refreshToken(): Promise<string> {
    const refreshToken = localStorage.getItem('workhub_refresh_token')
    const response = await request<{ accessToken: string }>({
      method: 'POST',
      url: '/auth/refresh',
      data: { refreshToken },
    })

    tokenStore.setAccessToken(response.value.accessToken)
    return response.value.accessToken
  }

  async logout(context: LogoutContext): Promise<void> {
    await request({
      method: 'POST',
      url: '/auth/logout',
      data: context,
    })

    tokenStore.clearAccessToken()
    localStorage.removeItem('workhub_refresh_token')
    localStorage.removeItem('workhub_user')
  }

  saveUser(user: User): void {
    // ⚠️ Writes profile to localStorage for "quick checks"
    localStorage.setItem('workhub_user', JSON.stringify(user))
  }
}

export const authService = new AuthService()
```

---

## 4. Auth Context & Provider

**Source:** [`src/core/auth/auth.context.tsx`]

### 4.1 Context Shape

```typescript
interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean // true during session restore
  error: string | null
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => Promise<void>
}
```

### 4.2 Initial State

```typescript
const initialState = {
  user: null,
  isAuthenticated: false,
  // isLoading is true ONLY if a refresh token exists in localStorage
  isLoading: authService.hasStoredSession(),
  error: null,
}
```

This means `PrivateRoute` will show a loading spinner during session restore — preventing the flash of `/login` redirect for returning users.

### 4.3 Session Restore on Mount

```typescript
useEffect(() => {
  const restoreSession = async () => {
    if (!authService.hasStoredSession()) {
      setState(s => ({ ...s, isLoading: false }));
      return;
    }

    try {
      // Step 1: Refresh access token (uses stored refresh token)
      await authService.refreshToken(); // sets tokenStore._accessToken

      // Step 2: Fetch user profile with new token
      const response = await request<User>({ url: '/users/me' });

      // Step 3: Hydrate auth state
      setState({
        user: response.value,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      // Session restore failed — treat as logged out
      await authService.logout(...);
      setState({ user: null, isAuthenticated: false, isLoading: false, error: null });
    }
  };

  restoreSession();
}, []);
```

### 4.4 Event Listeners

`AuthProvider` listens for custom window events dispatched by the Axios interceptor:

```typescript
useEffect(() => {
  const handleSessionExpired = async () => {
    await handleLogout()
  }

  const handleOrgAccessDenied = () => {
    queryClient.clear()
    useUserStore.getState().setActiveOrganizationId(null)
  }

  window.addEventListener('auth:session-expired', handleSessionExpired)
  window.addEventListener('auth:org-access-denied', handleOrgAccessDenied)

  return () => {
    window.removeEventListener('auth:session-expired', handleSessionExpired)
    window.removeEventListener('auth:org-access-denied', handleOrgAccessDenied)
  }
}, [])
```

---

## 5. Authentication Flows

### 5.1 Login Flow

```plaintext
1. User submits login form (LoginPage)
2. LoginPage calls auth.login(email, password) from useAuth()
3. AuthProvider.login():
   a. POST /auth/login → { accessToken, refreshToken, user }
   b. tokenStore.setAccessToken(accessToken)     [in-memory]
   c. localStorage.setItem('workhub_refresh_token', refreshToken)
   d. authService.saveUser(user)                 [localStorage - quick check only]
   e. GET /users/me → full user profile with roles
   f. setState({ user, isAuthenticated: true, isLoading: false })
4. PrivateRoute re-evaluates → isAuthenticated=true
5. Navigate to state.from?.pathname || '/dashboard'
```

### 5.2 Session Restore Flow (Page Reload)

```plaintext
1. Browser reloads → main.tsx re-executes
2. AuthProvider mounts
3. authService.hasStoredSession() → checks localStorage for 'workhub_refresh_token'
4. If found: setState({ isLoading: true }) (spinner shown in PrivateRoute)
5. POST /auth/refresh with stored refresh token
6. Receive new accessToken → tokenStore.setAccessToken()
7. GET /users/me → user profile
8. setState({ user, isAuthenticated: true, isLoading: false })
9. PrivateRoute renders AppLayout + page
```

### 5.3 Token Refresh Flow (Axios Interceptor)

```plaintext
1. API request returns 401 Unauthorized
2. Axios interceptor detects 401
3. If no _refreshPromise:
   a. Create shared _refreshPromise = authService.refreshToken()
   b. Multiple concurrent 401s share this promise (no duplicate refreshes)
4. Await _refreshPromise → new accessToken
5. _refreshPromise = null (cleared on completion)
6. Retry original request with new Authorization header
7. If refreshToken() itself fails:
   a. tokenStore.clearAccessToken()
   b. localStorage.removeItem('workhub_refresh_token')
   c. window.dispatchEvent(new Event('auth:session-expired'))
   d. AuthProvider handles → logout → navigate to /login
```

### 5.4 Logout Flow

```plaintext
1. User clicks logout (Sidebar DropdownButton)
2. useAuth().logout() called
3. POST /auth/logout { userId, refreshToken, accessToken }
4. Server invalidates refresh token
5. tokenStore.clearAccessToken()              [in-memory cleared]
6. localStorage.removeItem('workhub_refresh_token')
7. localStorage.removeItem('workhub_user')
8. queryClient.clear()                        [React Query cache cleared]
9. setState({ user: null, isAuthenticated: false })
10. PrivateRoute re-evaluates → navigate to /login
```

---

## 6. Route Authorization

### 6.1 PrivateRoute [`src/router/PrivateRoute.tsx`]

```tsx
const PrivateRoute = ({ requiredRoles }: { requiredRoles?: Role[] }) => {
  const { isAuthenticated, isLoading, user } = useAuth()

  if (isLoading) return <LoadingSpinner />

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (requiredRoles && !user?.roles?.some((r) => requiredRoles.includes(r))) {
    return <Navigate to="/403" replace />
  }

  return <Outlet />
}
```

### 6.2 Role System

User roles are loaded from `GET /users/me` response and stored in `auth.context user.roles`.

**Known roles:**

- `Admin` — admin-only routes (`/admin`, `/users`, `/audit-log`, etc.)
- (Other roles as defined by backend — member, owner, etc.)

Admin routes use: `<PrivateRoute requiredRoles={['Admin']} />`

### 6.3 Sidebar Role Filtering

The Sidebar component reads `user.roles` to conditionally render the Admin section:

```typescript
const isAdmin = user?.roles?.includes('Admin')
// Admin section (Users, Audit Log) shown only when isAdmin
```

---

## 7. Session Timeout

**Source:** [`src/core/hooks/useSessionTimeout.ts`]  
**Mounted in:** `App.tsx`

```typescript
export function useSessionTimeout() {
  const { logout } = useAuth()
  const timerRef = useRef<ReturnType<typeof setTimeout>>()

  const resetTimer = useCallback(() => {
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      logout() // Auto-logout after 30 minutes of inactivity
    }, APP_CONFIG.SESSION_TIMEOUT) // 30 minutes
  }, [logout])

  useEffect(() => {
    const events = ['mousedown', 'keydown', 'touchstart', 'scroll']
    events.forEach((e) => window.addEventListener(e, resetTimer))
    resetTimer() // Start timer on mount

    return () => {
      events.forEach((e) => window.removeEventListener(e, resetTimer))
      clearTimeout(timerRef.current)
    }
  }, [resetTimer])
}
```

`useCallback` with stable `logout` reference prevents the timer from restarting on state changes.

---

## 8. Auth in API Clients

### 8.1 Axios (REST)

```typescript
// Request interceptor attaches access token to every request
config.headers.Authorization = `Bearer ${tokenStore.getAccessToken()}`
```

### 8.2 Apollo Client (GraphQL)

```typescript
// Auth link prepends token to GraphQL requests
const authLink = setContext((_, { headers }) => ({
  headers: {
    ...headers,
    Authorization: `Bearer ${tokenStore.getAccessToken()}`,
  },
}))
```

### 8.3 SignalR

```typescript
// Hub connection includes token factory
.withUrl(hubPath, {
  accessTokenFactory: () => tokenStore.getAccessToken() ?? '',
})
```

All three transport mechanisms read from the same `tokenStore`, ensuring consistent auth state.

---

## 9. Security Properties Summary

| Concern                           | Implementation                                | Rating        |
| --------------------------------- | --------------------------------------------- | ------------- |
| XSS token theft                   | Access token in-memory only                   | ✅ Excellent  |
| CSRF                              | Bearer token in header (not cookie)           | ✅ Good       |
| Token refresh race condition      | Single shared `_refreshPromise`               | ✅ Excellent  |
| Session persistence               | Refresh token in localStorage                 | ✅ Acceptable |
| User data persistence             | Profile not stored in React Query persist     | ✅ Good       |
| Role enforcement                  | PrivateRoute + server-side enforcement        | ✅ Good       |
| Session timeout                   | 30-min inactivity monitor                     | ✅ Good       |
| Multi-tab token sharing           | localStorage refresh token shared across tabs | ⚠️ Acceptable |
| Token storage for GraphQL/SignalR | Same tokenStore                               | ✅ Consistent |
