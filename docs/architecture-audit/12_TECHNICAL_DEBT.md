# WorkHub.FE — Technical Debt Register

**Document Version:** 1.0  
**Scope:** All identified technical debts with descriptions, severity, root cause, recommended fix, and effort estimate

---

## Debt Register Summary

| #   | Item                                                    | Severity | Category        | Effort |
| --- | ------------------------------------------------------- | -------- | --------------- | ------ |
| 1   | DashboardPage — 6 parallel queries waterfall            | Medium   | Architecture    | Small  |
| 2   | useNotificationHub — userStore profile race condition   | Medium   | Bug-risk        | Small  |
| 3   | ChatHub singleton — not React-lifecycle-aware           | Medium   | Architecture    | Medium |
| 4   | tokenStore — module-level mutable state                 | Low-Med  | Testability     | Small  |
| 5   | Apollo Client — near-unused infrastructure              | Low      | Bundle size     | Small  |
| 6   | rxjs — dependency with unclear usage                    | Low      | Maintenance     | Small  |
| 7   | authService.saveUser() — unnecessary localStorage write | Low      | Security        | XS     |
| 8   | Sidebar isCollapsed — inverted boolean naming           | Low      | Readability     | XS     |
| 9   | DashboardPage — 9 inline loading checks                 | Low      | Maintainability | Small  |
| 10  | Fake progress bar — not tied to actual load timing      | Low      | UX              | Small  |
| 11  | notificationHub — delayed hub join on first session     | Medium   | Bug-risk        | Small  |

**Severity Scale:** Critical / High / Medium / Low / XS  
**Effort Scale:** XS (<1h) / Small (1-4h) / Medium (0.5-2d) / Large (3-5d)

---

## Debt Item 1: DashboardPage — 6 Parallel Query Waterfall

**File:** `src/modules/dashboard/pages/DashboardPage.tsx`  
**Severity:** Medium  
**Category:** Architecture / Performance  
**Effort:** Small (2-4 hours)

### Description

`DashboardPage` fires 6 parallel React Query calls on mount:

- `useTaskStatistics()`
- `useOverdueTasks()`
- `useMyTasks()`
- `useUpcomingMeetings()`
- `useNotifications()`
- `useUnreadCount()`

The page has a single loading gate with 9 `isPending/isLoading` checks that waits for ALL 6 queries to resolve before rendering anything. On slow connections, users see a spinner for the duration of the slowest query.

### Root Cause

Page was built without per-section loading boundaries. All data was loaded at the page level with a single early return on loading.

### Risk

- Poor perceived performance on slow connections
- All-or-nothing render prevents progressive disclosure
- DashboardPage with 9 loading checks approaches "god page" anti-pattern

### Recommended Fix

1. Extract a `useDashboardData` hook to encapsulate all 6 queries
2. Add per-section Suspense boundaries with skeleton placeholder UIs
3. Long-term: consider a `/dashboard/summary` backend endpoint returning all data in one request

```typescript
// New hook structure
function useDashboardData() {
  const stats = useTaskStatistics()
  const overdue = useOverdueTasks()
  const myTasks = useMyTasks()
  const meetings = useUpcomingMeetings()
  const notifications = useNotifications()
  const unreadCount = useUnreadCount()
  return { stats, overdue, myTasks, meetings, notifications, unreadCount }
}
```

```tsx
// New page structure
<DashboardLayout>
  <Suspense fallback={<StatsSkeleton />}>
    <StatisticsPanel />
  </Suspense>
  <Suspense fallback={<TaskListSkeleton />}>
    <OverdueTasksPanel />
  </Suspense>
  {/* etc. */}
</DashboardLayout>
```

---

## Debt Item 2: useNotificationHub — userStore Profile Race Condition

**File:** `src/modules/notifications/hooks/useNotificationHub.ts`  
**Severity:** Medium  
**Category:** Bug-risk / Architecture  
**Effort:** Small (1-2 hours)

### Description

`useNotificationHub` reads `userStore.profile?.id` to determine the userId for joining the SignalR user group:

```typescript
const userId = useUserStore((state) => state.profile?.id)
// Hub only joins group when userId is truthy
```

`userStore.profile` is **not persisted** to localStorage. It is populated when `AuthProvider` completes session restore and calls `userStore.setProfile(user)`. However, there is a timing window between app mount and auth context resolution where `profile` is `null`.

### Root Cause

The notification hub uses `userStore` (Zustand) as its user identity source, but `userStore.profile` is dependent on auth context resolution. The auth context (`authContext.user`) is the authoritative source for user identity, but the notification hook bypasses it in favor of userStore.

### Risk

- On initial login or session restore, the notification hub may not join the user group immediately
- Real-time notifications delivered during this window could be missed
- User sees notification badge only after hub group join succeeds

### Recommended Fix

Change `useNotificationHub` to use `useAuth()` instead of `userStore`:

```typescript
// Before (race condition)
const userId = useUserStore((state) => state.profile?.id)

// After (authoritative source)
const { user } = useAuth()
const userId = user?.id
```

This ensures hub connection only attempts after auth context resolves.

---

## Debt Item 3: ChatHub Singleton — Not React-Lifecycle-Aware

**File:** `src/modules/chat/signalr/chat.hub.ts`  
**Severity:** Medium  
**Category:** Architecture / Memory Leak  
**Effort:** Medium (0.5-1 day)

### Description

`chatHub` is exported as a module-level singleton:

```typescript
export const chatHub = new ChatHub() // Created once at module load
```

Problems:

1. **Cross-session state:** If user logs out and a new user logs in, the old user's WebSocket connection is not destroyed. The `joinedRooms` Set persists with the old user's rooms.
2. **No lifecycle binding:** The hub persists across React renders and user sessions — it is not tied to any React component lifecycle.
3. **Reconnect with stale token:** On reconnect, `accessTokenFactory` reads from `tokenStore`. If the old user's session was cleared, a new user's token would be used (or an invalid token if not yet refreshed).

### Root Cause

The class-based singleton pattern was chosen for simplicity and to prevent multiple connections. The lifecycle implications were not fully considered.

### Risk

- Memory leak (connection not closed on logout)
- Potential message leakage between user sessions
- Stale room subscriptions if joinedRooms not cleared on logout

### Recommended Fix

**Option A (Quick fix):** Add destroy-on-logout:

```typescript
// auth.context.tsx logout flow:
chatHub.stop()
chatHub.clearJoinedRooms() // Add this method to ChatHub class
```

**Option B (Better):** Add a `reset()` method called on logout:

```typescript
class ChatHub {
  reset(): void {
    this.stop()
    this.joinedRooms.clear()
    // Re-create connection with fresh state
    this.connection = createHubConnection(APP_CONFIG.CHAT_HUB)
  }
}
```

---

## Debt Item 4: tokenStore — Module-Level Mutable State

**File:** `src/core/auth/token.store.ts`  
**Severity:** Low-Medium  
**Category:** Testability / Architecture  
**Effort:** Small (2-4 hours)

### Description

The access token is stored in a module-level variable:

```typescript
let _accessToken: string | null = null
```

This pattern has testability implications:

- The same module instance is reused across all test cases
- Without explicit reset, token state bleeds between tests
- Difficult to mock in unit tests without module-level manipulation

### Root Cause

Module-level singletons are the simplest way to share state outside React. The pattern is appropriate for production use but not test-friendly.

### Risk

- Tests may behave differently based on execution order
- Testing the token refresh flow requires careful cleanup
- False positives/negatives in auth-related tests

### Recommended Fix

Add a `clearAll()` method for test teardown:

```typescript
export const tokenStore = {
  getAccessToken: () => _accessToken,
  setAccessToken: (token: string) => {
    _accessToken = token
  },
  clearAccessToken: () => {
    _accessToken = null
  },
  // For testing only:
  __resetForTesting: () => {
    _accessToken = null
  },
}
```

Or use a factory function pattern for better dependency injection in tests.

---

## Debt Item 5: Apollo Client — Near-Unused Infrastructure

**File:** `src/core/api/graphql.config.ts`, `src/main.tsx`  
**Severity:** Low  
**Category:** Bundle size / Maintenance  
**Effort:** Small (1-3 hours to evaluate and remove)

### Description

Apollo Client 4.1.6 is fully provisioned in the application:

- `ApolloProvider` wraps the entire app in `main.tsx`
- `apollo-vendor` chunk created (~35KB+ gzipped)
- Only confirmed consumer: `useTasksGraphQL` in `modules/tasks/hooks/`

### Root Cause

Apollo was likely provisioned with intent to migrate more data access to GraphQL, but the migration was not fully executed.

### Risk

- Every user downloads `apollo-vendor` chunk even if they never use tasks via GraphQL
- Maintenance burden: keeping Apollo updated without clear ROI
- InMemoryCache + React Query cache are separate caches for the same task data

### Recommended Fix — Decision Required

**Option A:** Expand GraphQL usage to justify Apollo:

- Move organizations, teams, or notifications to GraphQL
- Use Apollo subscriptions for real-time (instead of SignalR where appropriate)
- This fully justifies the Apollo dependency

**Option B:** Remove Apollo, convert useTasksGraphQL to REST:

- Remove `@apollo/client` from package.json
- Refactor `useTasksGraphQL` to use `useTasks` (already exists via REST)
- Remove `ApolloProvider` from `main.tsx`
- Save ~35KB+ from bundle

---

## Debt Item 6: rxjs — Dependency with Unclear Usage

**File:** `package.json`  
**Severity:** Low  
**Category:** Maintenance / Bundle size  
**Effort:** XS (1-2 hours investigation)

### Description

`rxjs 7.8` is listed as a dependency but its usage within the codebase has not been confirmed from the available code analysis. It may be:

- A direct dependency that was used but removed from component code
- A transitive dependency from another library
- Used in a utility/helper file not reviewed

### Root Cause

Dependency was either added with incomplete usage or exists as a leftover from a previous architectural approach.

### Risk

- If unused: unnecessarily increases bundle size
- Maintenance overhead for a library with no value
- Potential tree-shaking gaps if imported broadly

### Recommended Fix

1. Run: `npx depcheck` to identify if rxjs is truly used
2. Search: `grep -r "from 'rxjs'" src/` to find all imports
3. If unused: remove from `package.json` + `npm install`
4. If used: document where and why it's used in this audit

---

## Debt Item 7: authService.saveUser() — Unnecessary localStorage Write

**File:** `src/core/auth/auth.service.ts`  
**Severity:** Low  
**Category:** Security / Cleanliness  
**Effort:** XS (<1 hour)

### Description

`auth.service.ts` writes the user profile to localStorage on login:

```typescript
saveUser(user: User): void {
  localStorage.setItem('workhub_user', JSON.stringify(user));
}
```

This profile is described in comments as being for "quick checks" but the auth state is authoritatively managed by `AuthContext`, which populates from `/users/me` on session restore.

### Root Cause

Early optimization to avoid waiting for `/users/me` on session restore by loading user from localStorage. The auth flow was later improved to properly call `/users/me`, making this localStorage write redundant.

### Risk

- User profile data (name, email, roles) unnecessarily in localStorage
- Could mislead developers into using localStorage profile instead of auth context
- Minor security concern if user profile contains sensitive fields

### Recommended Fix

Remove `saveUser()` and its localStorage entry. The `authService.restoreSession()` flow already calls `GET /users/me` to get the authoritative user profile.

If performance of the initial session restore `/users/me` call is a concern, consider adding the user profile to the `/auth/refresh` response instead.

---

## Debt Item 8: Sidebar isCollapsed — Inverted Boolean Naming

**File:** `src/shared/components/layout/Sidebar.tsx`  
**Severity:** Low  
**Category:** Readability / UX  
**Effort:** XS (<30 minutes)

### Description

```typescript
const [isCollapsed, setIsCollapsed] = useState(true) // true = EXPANDED (inverted!)
```

The default value of `true` for `isCollapsed` actually means the sidebar is **expanded** by default. This is a naming inversion that will confuse any developer reading or modifying Sidebar code.

### Root Cause

Likely a naming mistake during initial implementation or an inversion when the default behavior was changed.

### Risk

- Confuses new developers
- Risk of accidentally inverting the logic when making changes
- Makes the component harder to read

### Recommended Fix

Option A (minimal): Rename variable:

```typescript
const [isExpanded, setIsExpanded] = useState(true)
// And update all references: !isCollapsed → isExpanded
```

Option B (if Sidebar state should be global): Move to `uiStore`:

```typescript
// uiStore
sidebarExpanded: boolean // default: true
```

---

## Debt Item 9: DashboardPage — 9 Inline Loading Checks

**File:** `src/modules/dashboard/pages/DashboardPage.tsx`  
**Severity:** Low  
**Category:** Maintainability / Architecture  
**Effort:** Small (2-4 hours, depends on refactor scope)

### Description

DashboardPage has 9 inline `isPending` / `isLoading` checks inlined in the render logic. This contributes to the "god page" anti-pattern where the page contains too much logic.

Combined with managing 6 queries, the page likely has 100+ lines of loading/error orchestration that belongs in a dedicated hook.

### Recommended Fix

Extract `useDashboardData` hook (also fixes Debt Item #1):

- Single loading state per section
- Error states per section
- Pages becomes a pure layout orchestrator

---

## Debt Item 10: Fake Progress Bar — Not Tied to Actual Load Timing

**File:** `src/shared/components/layout/AppLayout.tsx`  
**Severity:** Low  
**Category:** UX / Architecture  
**Effort:** Small (2-4 hours)

### Description

```typescript
// Fixed delays that don't reflect actual navigation timing
setTimeout(() => setProgress(20), 90)
setTimeout(() => setProgress(70), 260)
setTimeout(() => setProgress(0), 420) // hides at 420ms regardless
```

The progress bar:

- Shows "100% done" at 420ms even if the page hasn't loaded
- Does not respond to actual React Query loading states
- Does not respond to actual lazy chunk download time

### Recommended Fix

**Option A:** Connect to React Router's pending navigation state:

```typescript
const navigation = useNavigation() // React Router 7
const isNavigating = navigation.state === 'loading'
```

**Option B:** Connect to `useIsFetching()` from React Query:

```typescript
const isFetching = useIsFetching()
// Show progress bar while any query is in flight
```

---

## Debt Item 11: notificationHub — Delayed Hub Join on First Session

**File:** `src/modules/notifications/signalr/notification.hub.ts`  
**Severity:** Medium  
**Category:** Bug-risk  
**Effort:** Small (1-2 hours)

### Description

The notification hub starts and joins the user group only when `userStore.profile?.id` is available. On first login:

1. Auth resolves → `AuthContext.user` set
2. `AuthProvider` should also call `userStore.setProfile(user)` — but there's a potential ordering issue
3. `useNotificationHub` observes `userStore.profile?.id` via Zustand selector
4. If `userStore.profile` is set after `useNotificationHub` first renders, the hub joins correctly
5. But if there's any delay or ordering issue, the hub join is skipped on first render

This creates a window where notifications delivered immediately after login could be missed (they won't trigger real-time delivery until the hub joins the user group).

### Root Cause

The notification hub was wired to `userStore.profile` (Zustand) instead of the authoritative `AuthContext.user` (React Context). These are not guaranteed to be set in the same render cycle.

### Recommended Fix

Same as Debt Item #2 — use `useAuth()` as the identity source:

```typescript
// useNotificationHub.ts
const { user } = useAuth()
// Instead of:
// const userId = useUserStore(state => state.profile?.id);

useEffect(() => {
  if (!user?.id) return
  notificationHub.start().then(() => notificationHub.joinUserGroup(user.id))
}, [user?.id])
```

This ties the hub initialization to the authoritative auth state.

---

## Remediation Priority Matrix

| Debt                            | Priority | Sprint   | Owner           |
| ------------------------------- | -------- | -------- | --------------- |
| #2 + #11: Notification hub race | P1       | Sprint 1 | Frontend        |
| #3: ChatHub lifecycle           | P1       | Sprint 1 | Frontend        |
| #1 + #9: Dashboard god page     | P2       | Sprint 2 | Frontend        |
| #7: authService.saveUser        | P3       | Sprint 2 | Frontend        |
| #8: Sidebar isCollapsed naming  | P3       | Sprint 2 | Frontend        |
| #5: Apollo audit                | P3       | Sprint 3 | Arch + Frontend |
| #6: rxjs audit                  | P3       | Sprint 3 | Frontend        |
| #4: tokenStore testability      | P4       | Sprint 3 | Frontend        |
| #10: Progress bar               | P4       | Sprint 4 | Frontend        |
