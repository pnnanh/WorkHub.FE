# WorkHub.FE — Runtime Execution Flows

**Document Version:** 1.0  
**Scope:** Application startup, session restore, route navigation, real-time setup, performance monitoring

---

## 1. Application Startup Sequence

**Source:** [`src/main.tsx`], [`src/app.tsx`], [`src/core/auth/auth.context.tsx`]

### 1.1 Cold Start (First Visit or Cleared Cache)

```
Time 0: Browser parses index.html
        └── Loads /assets/main-[hash].js (initial bundle)

Time 1: main.tsx executes (synchronous)
        ├── PerformanceMonitor.init()          — Web Vitals observer starts
        ├── Service Worker check:
        │   └── if (PROD && window.isSecureContext) registerSW(...)
        ├── QueryClient created (retry:1, gcTime:24h, staleTime:5min)
        ├── Apollo Client created (InMemoryCache, auth link)
        └── ReactDOM.createRoot(...).render(...)

Time 2: Provider stack mounts (synchronous React render)
        QueryClientProvider → ApolloProvider → AccessibilityProvider → AuthProvider

Time 3: AuthProvider mounts
        └── authService.hasStoredSession() → false (no refresh token)
        └── setState({ isLoading: false })   — no session to restore
        └── isAuthenticated = false

Time 4: App.tsx mounts
        ├── useUiStore(state => state.theme)  — read theme
        ├── useSessionTimeout()                — event listeners attached
        └── AppRouter renders

Time 5: PrivateRoute evaluates
        └── isLoading=false, isAuthenticated=false
        └── Navigate to /login

Time 6: LoginPage renders (eager — no lazy import)
        └── User sees login form immediately

Time 7: requestIdleCallback fires (max 2s after initial render)
        └── preloadCommonRoutes() — warms up lazy page chunks
```

### 1.2 Returning User (Refresh Token in localStorage)

```
Time 0: Browser parses index.html → loads bundle

Time 1: main.tsx executes → providers mount → React Query cache dehydrates
        └── localStorage key 'WORKHUB_QUERY_CACHE_V2' restored
        └── Cached preferences/theme data available immediately

Time 2: AuthProvider mounts
        └── authService.hasStoredSession() → true
        └── setState({ isLoading: TRUE })  — session restore pending

Time 3: PrivateRoute evaluates → isLoading=true → shows spinner

Time 4: AuthProvider calls restoreSession() [async]
        ├── POST /auth/refresh { refreshToken }
        ├── tokenStore.setAccessToken(newToken)
        └── GET /users/me → user profile

Time 5: setState({ user, isAuthenticated: true, isLoading: false })

Time 6: PrivateRoute re-evaluates → isAuthenticated=true
        └── AppLayout renders
        └── DashboardPage mounts (eager)

Time 7: DashboardPage fires 6 parallel React Query fetches:
        ├── useTaskStatistics()
        ├── useOverdueTasks()
        ├── useMyTasks()
        ├── useUpcomingMeetings()
        ├── useNotifications()
        └── useUnreadCount()

Time 8: Queries return → Dashboard renders with data

Time 9: Real-time setup:
        ├── useNotificationHub detects userId → notificationHub.start()
        └── notificationHub.joinUserGroup(userId)

Time 10: requestIdleCallback → preloadCommonRoutes()
```

---

## 2. Route Navigation Flow

### 2.1 Initial Navigation (Direct URL Access)

```
1. User navigates to /tasks (protected route)
2. React Router matches /tasks → PrivateRoute
3. PrivateRoute: isLoading? → spinner
4. isAuthenticated? → if no → /login with state.from='/tasks'
5. If authenticated: AppLayout renders
6. React.lazy(() => import('./TasksPage')) triggers:
   a. Suspense shows <Loading fullScreen />
   b. Browser downloads tasks-[hash].js chunk
   c. Suspense resolves → TasksPage renders
7. AppLayout shows fake progress bar (setTimeout-based)
8. TasksPage:
   a. useTasksPageState() initializes filter state
   b. useTasks({ ...filters }) fires React Query
   c. GET /tasks?... returns data
   d. Task list renders
```

### 2.2 Subsequent Navigation (Cached Route)

```
1. User navigates /tasks → /chat
2. React Router: /chat → PrivateRoute (already authenticated)
3. React.lazy(() => import('./ChatPage')) — already in module cache
4. No network request for JS chunk
5. ChatPage renders immediately
6. useChatRooms() fires: React Query checks cache
   a. If stale (>5min): return cached + background refetch
   b. If fresh: return cached data
7. chatHub.start() if not already connected
8. chatHub.joinRoom(activeRoomId)
```

---

## 3. Protected Route with Role Check

```
1. Admin navigates to /users
2. React Router → PrivateRoute requiredRoles=['Admin']
3. isAuthenticated=true ✓
4. user.roles.some(r => ['Admin'].includes(r)):
   a. True → render Outlet (UsersListPage)
   b. False → Navigate to /403
5. ForbiddenPage renders at /403
```

---

## 4. Real-time Hub Initialization

### 4.1 Notification Hub Setup

```
1. App renders → useNotificationHub() mounts
2. Checks: userId = useUserStore(s => s.profile?.id)
3. If userId null (profile not yet set) → hub doesn't start yet
4. AuthProvider resolves session → userStore.profile set
5. useNotificationHub: userId changes (non-null) → useEffect fires
6. notificationHub.start() → WebSocket to /hubs/notifications
7. notificationHub.joinUserGroup(userId)
8. Server adds connection to user-specific SignalR group
9. Hub ready to receive notifications
```

### 4.2 Chat Hub Setup

```
1. ChatPage mounts with roomId (from URL or room selection)
2. useChatHub(roomId) mounts
3. useEffect fires:
   a. chatHub.start() (no-op if already started — singleton)
   b. chatHub.joinRoom(roomId) → JoinRoom SignalR method
   c. Register event handlers (onMessage, onTyping, etc.)
4. chatHub.start() returns when WebSocket to /hubs/chat connected
5. Room messages load via useChatMessages (REST + React Query)
6. Real-time events start flowing
7. On cleanup (roomId change or unmount):
   a. chatHub.leaveRoom(roomId) → LeaveRoom SignalR method
   b. State resets (new roomId triggers new useReducer state)
```

### 4.3 Hub Reconnect Flow

```
SignalR withAutomaticReconnect() handles disconnections:

1. Connection drops (network issue / server restart)
2. SignalR attempts reconnect (exponential backoff)
3. On reconnect:
   a. Chat hub: iterates joinedRooms Set → re-joins all rooms
   b. Notification hub: re-joins user group
4. ConnectionState event fires → UI can show "Reconnecting..." indicator
5. On success: hub ready again, events flowing
```

---

## 5. Session Timeout Flow

**Source:** [`src/core/hooks/useSessionTimeout.ts`]

```
1. App.tsx mounts → useSessionTimeout() attaches listeners:
   window.addEventListener('mousedown', resetTimer)
   window.addEventListener('keydown', resetTimer)
   window.addEventListener('touchstart', resetTimer)
   window.addEventListener('scroll', resetTimer)

2. Timer initialized: 30 minutes (APP_CONFIG.SESSION_TIMEOUT)

3. User active → any event fires → resetTimer():
   a. clearTimeout(timerRef.current)
   b. timerRef.current = setTimeout(logout, 30min)

4. User inactive for 30 minutes:
   a. Timer fires → logout() called
   b. POST /auth/logout
   c. tokenStore.clearAccessToken()
   d. localStorage.removeItem('workhub_refresh_token')
   e. setState({ isAuthenticated: false })
   f. Navigate to /login with "Session expired" message
```

---

## 6. Token Refresh Mid-Session

```
1. User actively using app
2. Access token expires (server-side)
3. Any API call returns 401
4. Axios response interceptor:
   a. Checks: _refreshPromise exists?
   b. If no: _refreshPromise = authService.refreshToken()
   c. Multiple 401s in flight share same _refreshPromise
5. POST /auth/refresh → new accessToken
6. tokenStore.setAccessToken(newToken)
7. _refreshPromise = null
8. All 401'd requests retried with new token
9. User experience: seamless (requests succeed with slight delay)
```

---

## 7. React Query Cache Hydration/Dehydration

```
On app start (localStorage has WORKHUB_QUERY_CACHE_V2):

1. React Query persisted cache restores from localStorage
2. Filter: only keys matching ['preferences', 'theme', 'ui'] prefixes
3. Stale threshold (staleTime: 5min):
   a. Data fresher than 5min → served immediately from cache
   b. Data older than 5min → served but marked stale → background refetch
4. Components consuming cached data render immediately (no loading state)
5. Background refetch updates cache silently

On tab close / page unload:

1. React Query serializes cache to localStorage (dehydrate)
2. Only non-sensitive keys persisted
3. gcTime (24h) determines how long stale data is kept in cache before GC
```

---

## 8. Lazy Chunk Loading Flow

```
1. User navigates to /meetings (first visit to this route)
2. React.lazy(() => import('../modules/meetings/pages/MeetingsPage')) triggers
3. Suspense fallback: <Loading fullScreen /> renders
4. Vite chunk: meetings-[hash].js downloads from CDN/server
5. Module parses and executes
6. Suspense resolves → MeetingsPage renders
7. AppLayout fake progress bar: 20% → 70% → hide (setTimeout-based)

Subsequent visits:
1. Navigate to /meetings
2. Module already in browser cache → instant
3. No Suspense fallback needed
```

---

## 9. Performance Monitoring Initialization

**Source:** [`src/core/utils/performance.ts`]

```
1. main.tsx: PerformanceMonitor.init() (synchronous)
2. PerformanceObserver created for:
   a. 'largest-contentful-paint' → LCP measurement
   b. 'first-input' → FID/INP measurement
   c. 'layout-shift' → CLS measurement
   d. 'navigation' → TTFB measurement
3. Observers run in background throughout session
4. Metrics collected and potentially reported to monitoring service
```

---

## 10. PreferencesSync Flow

**Source:** [`src/core/preferences/PreferencesSync.tsx`]

```
1. App.tsx renders → PreferencesSync mounts (no UI)
2. Waits for isAuthenticated=true (via useAuth())
3. On auth resolved:
   a. GET /users/preferences
   b. Response: { theme: 'dark', language: 'vi', ... }
4. uiStore.setTheme(preferences.theme)
5. App.tsx useEffect: document.documentElement.classList.toggle('dark', ...)
6. i18next.changeLanguage(preferences.language)
7. Preferences cached in React Query under ['preferences', ...]
   (persisted to localStorage for instant restore on next visit)
```

---

## 11. Organization Context Flow

```
1. User logs in → profile loaded (userStore.profile set)
2. If user has organizations: activeOrganizationId from localStorage
   a. Restored from: 'workhub_active_org_id'
3. Axios request interceptor reads:
   useUserStore.getState().activeOrganizationId
4. Every API request includes: X-Organization-Id: {orgId}
5. Backend scopes responses to the organization
6. User switches organization:
   a. setActiveOrganizationId(newOrgId)
   b. queryClient.clear() — clears all cached data
   c. All active queries refetch with new org context
7. New activeOrganizationId persisted to localStorage
```
