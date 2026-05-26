# WorkHub.FE — State Management Architecture

**Document Version:** 1.0  
**Scope:** All state layers — TanStack React Query, Zustand, React Context, local state, persistence strategy

---

## 1. State Management Philosophy

WorkHub.FE applies the **smallest valid scope** principle for all state:

```
Server data (cached)   → React Query
App-wide client state  → Zustand
Cross-cutting concerns → React Context
Screen/component state → useState / useReducer
```

This prevents state from being promoted to a higher scope than necessary, reducing unnecessary re-renders and coupling.

---

## 2. State Layer Summary

| Layer                | Tool                     | Scope                   | Persistence                  | Source                                    |
| -------------------- | ------------------------ | ----------------------- | ---------------------------- | ----------------------------------------- |
| Server cache         | TanStack React Query 5   | App-wide (shared cache) | localStorage (selected keys) | `src/main.tsx`                            |
| App client state     | Zustand 5                | App-wide                | Partial localStorage         | `src/modules/*/hooks/`                    |
| Auth state           | React Context            | App-wide                | In-memory (session-scoped)   | `src/core/auth/auth.context.tsx`          |
| Accessibility prefs  | React Context            | App-wide                | In-memory                    | `src/core/accessibility/`                 |
| Feature UI state     | useState / useReducer    | Component tree          | None (ephemeral)             | Feature hooks                             |
| Real-time room state | useReducer (in hook)     | Chat screen             | None                         | `modules/chat/hooks/useChatHub.ts`        |
| Dialog state         | Context (DialogProvider) | App-wide portal         | None                         | `shared/components/ui/DialogProvider.tsx` |

---

## 3. TanStack React Query (Server State)

**Version:** 5.96  
**Configuration Source:** [`src/main.tsx`]

### 3.1 Global Query Configuration

```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1, // Retry failed queries once
      gcTime: 24 * 60 * 60 * 1000, // Keep unused data for 24 hours
      staleTime: 5 * 60 * 1000, // Data fresh for 5 minutes
      refetchOnWindowFocus: false, // No refetch on window focus
    },
  },
})
```

### 3.2 Cache Persistence

**Persistence key:** `WORKHUB_QUERY_CACHE_V2`  
**Storage:** `localStorage`

**Critical security rule — only these key prefixes are persisted:**

- `['preferences', ...]`
- `['theme', ...]`
- `['ui', ...]`

**Never persisted (sensitive data):**

- `['tasks', ...]`
- `['chat', ...]`
- `['users', ...]`
- `['organization', ...]`
- `['files', ...]`
- `['audit', ...]`
- `['notifications', ...]`
- `['calendar', ...]`
- `['meetings', ...]`

This ensures user data is never cached in localStorage across sessions, preventing information leakage.

### 3.3 Query Key Convention

WorkHub.FE follows a structured key factory pattern:

```typescript
// Pattern:
;['feature', 'resource'][('feature', 'resource', id)][('feature', 'resource', params)]

// Documented examples:
taskKeys.all() = ['tasks', 'all']
taskKeys.detail(id) = ['tasks', 'detail', id]
taskKeys.statistics() = ['tasks', 'statistics']
taskKeys.comments(id) = ['tasks', 'comments', id]
taskKeys.labels(id) = ['tasks', 'labels', id]
taskKeys.attachments(id) = ['tasks', 'attachments', id]
taskKeys.blockers(id) = ['tasks', 'blockers', id]

notificationKeys.all() = ['notifications', 'all'][
  // Organization keys (inferred):
  ('organization', 'members', orgId)
][('teams', 'list')][('teams', 'detail', teamId)][('chat', 'rooms')][('chat', 'messages', roomId)]
```

Key factories are colocated within their respective feature modules.

### 3.4 Mutation Invalidation Pattern

After mutations, relevant queries are invalidated to trigger refetch:

```typescript
// Example: after creating a task
mutationFn: createTask,
onSuccess: () => {
  queryClient.invalidateQueries({ queryKey: taskKeys.all() });
  queryClient.invalidateQueries({ queryKey: taskKeys.statistics() });
}
```

### 3.5 useApiQuery / useApiMutation Wrappers

Feature hooks use wrappers from `src/core/hooks/useApi.ts` instead of calling `useQuery`/`useMutation` directly:

```typescript
// Core wrappers (inferred from usage)
function useApiQuery<T>(queryKey: QueryKey, apiFn: () => Promise<ApiResponse<T>>, options?) {
  return useQuery({
    queryKey,
    queryFn: async () => {
      const response = await apiFn()
      if (response.isFailure) throw new ApiError(response.error)
      return response.value
    },
    ...options,
  })
}

function useApiMutation<T, V>(mutationFn: (vars: V) => Promise<ApiResponse<T>>, options?) {
  return useMutation({
    mutationFn: async (vars) => {
      const response = await mutationFn(vars)
      if (response.isFailure) throw new ApiError(response.error)
      return response.value
    },
    ...options,
  })
}
```

This ensures consistent error handling and `ApiResponse<T>` unwrapping across all feature hooks.

### 3.6 Real-time Query Invalidation

The notification hub uses query invalidation as its React Query integration point:

```typescript
// In useNotificationHub:
hub.on('NotificationReceived', () => {
  queryClient.invalidateQueries({ queryKey: notificationKeys.all() })
})
```

This triggers a background refetch of notification data when real-time events arrive, keeping the cache fresh without manual state management.

---

## 4. Zustand Stores (App-Wide Client State)

**Version:** 5.0.12  
**Number of stores:** 2

### 4.1 `uiStore` [`src/...`]

**Persistence:** None (in-memory only)

```typescript
interface UiState {
  theme: 'light' | 'dark'
  sidebarOpen: boolean
}

interface UiActions {
  toggleSidebar: () => void
  setTheme: (theme: 'light' | 'dark') => void
}
```

**Usage:**

- `App.tsx` reads `theme` to sync to `document.documentElement.classList`
- Sidebar component reads `sidebarOpen` for mobile overlay
- `PreferencesSync` writes `theme` when user preferences load

**Note:** `DARK_MODE_ENABLED: true` feature flag gates the theme toggle UI.

### 4.2 `userStore` [`src/...`]

**Persistence:** Partial — only `activeOrganizationId` persisted to localStorage  
**Persistence key:** `workhub_active_org_id`

```typescript
interface UserState {
  profile: User | null // NOT persisted (loaded fresh from auth)
  activeOrganizationId: string | null // persisted to localStorage
}

interface UserActions {
  setProfile: (user: User | null) => void
  setActiveOrganizationId: (orgId: string | null) => void
}
```

**Usage:**

- `useNotificationHub` reads `profile?.id` to join SignalR user group ⚠️
- Axios request interceptor reads `activeOrganizationId` → attaches `X-Organization-Id` header
- Org context preserved across page reloads via localStorage persistence

**⚠️ Known Race Condition:**  
`profile` is `null` on initial mount until `AuthProvider` completes session restore. `useNotificationHub` may attempt to join the user group before `profile.id` is available. See `12_TECHNICAL_DEBT.md` Item #3 and #11.

### 4.3 Zustand Access Patterns

```typescript
// Component subscription (re-renders on change)
const theme = useUiStore((state) => state.theme)

// Selector for single field (optimized re-render)
const activeOrgId = useUserStore((state) => state.activeOrganizationId)

// Outside React (in interceptors, services)
const orgId = useUserStore.getState().activeOrganizationId
```

The `getState()` pattern is used in the Axios request interceptor, allowing imperative access to org context without a React component.

---

## 5. React Context (Cross-Cutting Providers)

### 5.1 Auth Context [`src/core/auth/auth.context.tsx`]

The primary auth state for the application:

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

**Initial state:**

- `isLoading: true` if localStorage contains a refresh token (session restore pending)
- `isLoading: false` if no session to restore

**Access:** `useAuth()` hook from `src/core/hooks/useAuth.ts`

### 5.2 Accessibility Context [`src/core/accessibility/AccessibilityProvider.tsx`]

```typescript
interface AccessibilityContextValue {
  // Likely contains: reducedMotion, highContrast, fontSize, etc.
}
```

**Access:** `useAccessibility()` hook from `src/core/hooks/useAccessibility.ts`

### 5.3 Dialog Context [`src/shared/components/ui/DialogProvider.tsx`]

Portal-based dialog management system:

```typescript
interface DialogContextValue {
  openDialog: (content: ReactNode) => void
  closeDialog: () => void
}
```

**Access:** `useDialog()` hook  
**Provider location:** Wraps `App` directly (inside `AppRouter`)

---

## 6. Local / Component State

Used for screen-local UI concerns that don't need to be shared:

### 6.1 `useReducer` for Complex Local State

**Chat hub state** uses `useReducer` for room state management:

```typescript
// In useChatHub.ts
type ChatAction =
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'EDIT_MESSAGE'; payload: Message }
  | { type: 'SET_TYPING'; payload: { userId: string; roomId: string } }
  | { type: 'CLEAR_TYPING'; payload: { userId: string } }
  | { type: 'RESET'; payload: { roomId: string } }

const [roomState, dispatch] = useReducer(chatReducer, initialState)
```

State is reset when the active `roomId` changes.

### 6.2 Feature Page State Hooks

Complex page state is extracted into dedicated hooks to prevent god-page anti-patterns:

```typescript
// useTasksPageState — task list page state
{
  search: string
  statusFilter: TaskStatus | null
  priorityFilter: TaskPriority | null
  assigneeFilter: string | null
  isCreateModalOpen: boolean
  organizationId: string | null
  viewMode: 'list' | 'board'
}
```

This is local state (not global) — it resets when the user navigates away from `/tasks`.

---

## 7. Apollo Client Cache (GraphQL)

**Version:** 4.1.6  
**Cache:** `InMemoryCache`  
**Fetch Policy:** `cache-and-network`  
**Source:** [`src/core/api/graphql.config.ts`]

```typescript
const apolloClient = new ApolloClient({
  uri: `${BASE_URL}/graphql`,
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: { fetchPolicy: 'cache-and-network' },
  },
})
```

**Current usage:** Only `useTasksGraphQL` in `modules/tasks/hooks/` uses Apollo.  
**⚠️ Risk:** Apollo Client adds ~35KB+ to the bundle (`apollo-vendor` chunk) for limited use. See `12_TECHNICAL_DEBT.md` Item #5.

---

## 8. State Persistence Summary

| State                | Tool                   | Persistence          | Key                      | Sensitive?                    |
| -------------------- | ---------------------- | -------------------- | ------------------------ | ----------------------------- |
| Access token         | tokenStore (in-memory) | None                 | —                        | ✅ Never persisted            |
| Refresh token        | localStorage           | localStorage         | `workhub_refresh_token`  | Necessary for session restore |
| User profile (auth)  | AuthContext            | None                 | —                        | ✅ Never persisted            |
| User profile (store) | userStore              | None (profile field) | —                        | ✅ Not persisted              |
| Active org ID        | userStore              | localStorage         | `workhub_active_org_id`  | Low sensitivity               |
| Theme preference     | React Query cache      | localStorage         | `['theme', ...]`         | No                            |
| UI preferences       | React Query cache      | localStorage         | `['preferences', ...]`   | No                            |
| Task data            | React Query cache      | Never                | `['tasks', ...]`         | ✅ Never persisted            |
| Chat messages        | React Query cache      | Never                | `['chat', ...]`          | ✅ Never persisted            |
| Notification data    | React Query cache      | Never                | `['notifications', ...]` | ✅ Never persisted            |

---

## 9. State Flow: Server Data Lifecycle

```
1. Component mounts
2. useApiQuery({ queryKey: [...], queryFn: apiFn })
3. React Query checks cache:
   a. Cache hit + fresh (< 5min) → return cached data
   b. Cache hit + stale → return cached data + refetch in background
   c. Cache miss → fetch from API
4. apiFn() → request<T>() → Axios → Backend REST
5. Response → ApiResponse<T> { value, isSuccess }
6. React Query stores result in cache (gcTime: 24h)
7. Component re-renders with data
8. Mutation occurs (user action)
9. onSuccess: queryClient.invalidateQueries([key])
10. React Query marks cache as stale
11. All subscribed components trigger background refetch
12. Components re-render with fresh data
```

---

## 10. State Flow: Real-time Updates

```
1. SignalR event arrives (e.g., NotificationReceived)
2. useNotificationHub handler fires
3. queryClient.invalidateQueries({ queryKey: notificationKeys.all() })
4. React Query schedules background refetch
5. NotificationCenter (if mounted) refetches notification list
6. Sidebar unread badge also refetches (uses same queryKey)
7. Both components update independently with fresh data
```

This pattern avoids maintaining a separate real-time state store and leverages React Query's existing subscription model.

---

## 11. Anti-Patterns Explicitly Avoided

| Anti-Pattern                   | How We Avoid It                               |
| ------------------------------ | --------------------------------------------- |
| Server state in Zustand        | React Query handles all server cache          |
| Feature state in global store  | Local state / feature hooks                   |
| Context for data lists         | React Query manages data fetching             |
| Storing tokens in localStorage | In-memory tokenStore for access token         |
| Persisting sensitive data      | Cache persistence limited to preferences only |
| `useEffect` for derived state  | Computed in render or via selector            |
