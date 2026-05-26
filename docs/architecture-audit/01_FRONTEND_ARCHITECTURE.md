# WorkHub.FE — Frontend Architecture

**Document Version:** 1.0  
**Scope:** Overall frontend architecture, structure, bootstrap, and layer responsibilities

---

## 1. Architecture Philosophy

WorkHub.FE is built on a **modular layered architecture** with feature-based organization. The design principles are:

1. **Feature isolation** — each domain lives in its own module with internal cohesion
2. **Dependency direction** — data flows downward: pages → hooks → api; components → shared
3. **Right tool for right job** — React Query for server state, Zustand for client state, Context for providers
4. **Security by default** — in-memory access tokens, minimal localStorage exposure
5. **Progressive loading** — lazy routes, idle-time preloading, PWA caching
6. **Accessibility first** — `AccessibilityProvider` at root, `axe-core` in CI pipeline

---

## 2. Directory Structure

```folder
src/
├── main.tsx                    # Application entry point, provider stack
├── app.tsx                     # App shell, theme sync, session timeout
│
├── router/
│   └── index.tsx               # Centralized BrowserRouter + all route definitions
│
├── modules/                    # 14 feature modules (domain-bounded)
│   ├── admin/
│   │   ├── pages/              # AdminDashboardPage, SystemHealthPage, UiComponentsDemoPage
│   │   └── (no hooks/api — admin aggregates data from other modules)
│   ├── auditlog/
│   │   ├── api/                # /audit/entities, /audit/users, /audit/search, /audit/export
│   │   ├── components/
│   │   ├── hooks/
│   │   └── pages/              # AuditLogPage
│   ├── auth/
│   │   ├── api/                # /auth/* endpoints
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/              # LoginPage, RegisterPage, ForgotPassword, ResetPassword, VerifyEmail
│   │   └── validators/         # zod schemas for auth forms
│   ├── calendar/
│   │   ├── api/                # /calendar/* endpoints
│   │   ├── components/
│   │   ├── hooks/
│   │   └── pages/              # CalendarPage, EventDetailPage
│   ├── chat/
│   │   ├── api/                # /chat/rooms/*, /chat/messages/*
│   │   ├── components/
│   │   ├── hooks/              # useChatHub, useChatMessages, useChatMutations, useChatRooms, useChatPageState
│   │   ├── pages/              # ChatPage (handles /chat + /chat/:roomId)
│   │   └── signalr/            # chat.hub.ts — SignalR hub singleton
│   ├── dashboard/
│   │   ├── hooks/              # Consumes hooks from tasks, meetings, notifications
│   │   └── pages/              # DashboardPage (EAGER-loaded)
│   ├── files-storage/
│   │   ├── api/                # /files/* endpoints
│   │   ├── components/
│   │   ├── hooks/
│   │   └── pages/              # FilesPage
│   ├── meetings/
│   │   ├── api/                # /meetings/* endpoints
│   │   ├── components/
│   │   ├── hooks/              # useUpcomingMeetings (also consumed by dashboard)
│   │   └── pages/              # MeetingsPage, MeetingDetailPage
│   ├── notifications/
│   │   ├── api/                # /notifications/* endpoints
│   │   ├── components/
│   │   ├── hooks/              # useNotificationHub, useNotifications, useUnreadCount, etc.
│   │   ├── pages/              # NotificationCenter
│   │   └── signalr/            # notification.hub.ts — SignalR hub singleton
│   ├── organizations/
│   │   ├── api/                # /organizations/* endpoints
│   │   ├── components/
│   │   ├── hooks/
│   │   └── pages/              # OrganizationsPage, OrganizationPage, OrganizationSettingsPage, InvitationResponsePage
│   ├── settings/
│   │   ├── api/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── pages/              # SettingsPage
│   ├── tasks/
│   │   ├── api/                # /tasks/* endpoints
│   │   ├── components/
│   │   ├── hooks/              # useTasks, useTask, useMyTasks, useTaskMutations, etc.
│   │   ├── pages/              # TasksPage, TaskDetailPage, MyTasksPage
│   │   └── types/
│   ├── teams/
│   │   ├── api/                # /teams/* endpoints
│   │   ├── components/
│   │   ├── hooks/
│   │   └── pages/              # TeamsPage, TeamDetailPage
│   └── users/
│       ├── api/                # /users/* endpoints
│       ├── components/
│       ├── hooks/
│       └── pages/              # ProfilePage, UsersListPage, UserDetailPage
│
├── core/                       # Cross-cutting infrastructure (not domain-specific)
│   ├── api/
│   │   ├── axios.config.ts     # Axios instance, request/response interceptors, dedup, retry
│   │   ├── graphql.config.ts   # Apollo Client configuration
│   │   ├── signalr.config.ts   # SignalR connection factory
│   │   ├── api-client.ts       # request<T>() wrapper returning ApiResponse<T>
│   │   └── system.api.ts       # System health endpoints
│   ├── auth/
│   │   ├── auth.context.tsx    # AuthContext + AuthProvider (React Context)
│   │   ├── auth.service.ts     # login(), logout(), refreshToken(), hasStoredSession()
│   │   └── token.store.ts      # In-memory access token (module-level variable)
│   ├── accessibility/
│   │   └── AccessibilityProvider.tsx
│   ├── hooks/
│   │   ├── useAuth.ts          # Consumes AuthContext
│   │   ├── useApi.ts           # Generic API wrapper
│   │   ├── useApiFormErrors.ts # Maps server validation errors → form fields
│   │   ├── useAccessibility.ts
│   │   ├── useDebounce.ts
│   │   ├── usePerformance.ts
│   │   ├── useSessionTimeout.ts # 30-min inactivity timeout
│   │   └── useSignalR.ts       # Generic SignalR hook
│   ├── preferences/
│   │   └── PreferencesSync.tsx # Syncs user preferences from server to Zustand
│   ├── types/
│   │   ├── auth.types.ts       # User, Role types
│   │   └── api.types.ts        # ApiResponse<T>, pagination types
│   └── utils/
│       ├── storage.utils.ts
│       ├── error.utils.ts
│       ├── date.utils.ts
│       └── performance.ts      # PerformanceMonitor class (PerformanceObserver-based)
│
└── shared/                     # Reusable UI building blocks (not domain-specific)
    ├── components/
    │   ├── errors/
    │   │   ├── ErrorBoundary.tsx
    │   │   ├── UnauthorizedPage.tsx    # /401
    │   │   ├── ForbiddenPage.tsx       # /403
    │   │   ├── NotFoundPage.tsx        # /404
    │   │   └── ServerErrorPage.tsx     # /500
    │   ├── feedback/
    │   │   └── Loading.tsx             # Loading spinner with fullScreen prop
    │   ├── forms/
    │   │   └── (form building blocks)
    │   ├── layout/
    │   │   ├── AppLayout.tsx           # Shell: Header + Sidebar + Outlet + Footer
    │   │   ├── Header.tsx
    │   │   ├── Sidebar.tsx             # Collapsible nav with role-based sections
    │   │   └── Footer.tsx
    │   └── ui/
    │       ├── Card.tsx / CardContent.tsx / CardHeader.tsx / CardTitle.tsx
    │       ├── Badge.tsx
    │       ├── Button.tsx
    │       ├── Tooltip.tsx
    │       ├── DropdownButton.tsx
    │       └── DialogProvider.tsx      # Portal-based dialog system
    └── constants/
        └── (shared constants, feature flags)
```

---

## 3. Application Bootstrap

### 3.1 Entry Point [`src/main.tsx`]

```tsx
// Service Worker (PROD + secure context only)
if (import.meta.env.PROD && window.isSecureContext) {
  registerSW({ ... });
}

// Performance monitoring
PerformanceMonitor.init();  // PerformanceObserver for Web Vitals

// React Query: persisted cache (localStorage key: WORKHUB_QUERY_CACHE_V2)
// Only persists keys with prefixes: 'preferences', 'theme', 'ui'
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      gcTime: 24 * 60 * 60 * 1000,      // 24 hours
      staleTime: 5 * 60 * 1000,           // 5 minutes
      refetchOnWindowFocus: false,
    }
  }
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Suspense fallback={<Loading fullScreen />}>
      <QueryClientProvider client={queryClient}>
        <ApolloProvider client={graphqlClient}>
          <AccessibilityProvider>
            <AuthProvider>
              <App />
            </AuthProvider>
          </AccessibilityProvider>
        </ApolloProvider>
      </QueryClientProvider>
    </Suspense>
  </React.StrictMode>
);

// Idle-time route preloading (2-second timeout)
requestIdleCallback(() => preloadCommonRoutes(), { timeout: 2000 });
```

### 3.2 App Shell [`src/app.tsx`]

```tsx
const App = () => {
  const theme = useUiStore((state) => state.theme)
  useSessionTimeout() // 30-min inactivity monitor

  // Sync theme to document.documentElement classList
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  return (
    <DialogProvider>
      <PreferencesSync /> {/* Syncs server preferences → Zustand uiStore */}
      <AppRouter />
    </DialogProvider>
  )
}
```

### 3.3 Bootstrap Sequence

```plain
1. Browser loads index.html → main.tsx executes
2. PerformanceMonitor.init() — Web Vitals observer starts
3. Service Worker registered (prod + secure context only)
4. React Query client created with persistence config
5. Apollo Client created with auth token link
6. Provider stack renders: QCP → Apollo → Accessibility → Auth
7. AuthProvider mounts:
   a. Checks localStorage for refresh token
   b. If found → calls POST /auth/refresh → stores accessToken in memory
   c. Calls GET /users/me → sets user profile
   d. Sets isAuthenticated=true, isLoading=false
8. App.tsx mounts → reads uiStore.theme → starts session timeout monitor
9. AppRouter renders → BrowserRouter + route tree
10. PrivateRoute checks isAuthenticated → renders AppLayout
11. Route component (lazy) loads via React.lazy import
12. Idle callback fires → preloadCommonRoutes()
```

---

## 4. Layer Responsibilities

### 4.1 Pages (Screen Orchestrators)

**Location:** `src/modules/<feature>/pages/`

Pages are responsible for:

- Reading route params (`useParams`, `useSearchParams`)
- Calling feature hooks to obtain data and actions
- Assembling feature sections into screen layout
- Handling page-level navigation decisions

Pages should **not** contain:

- Inline data transformation logic
- Direct API calls
- Complex modal orchestration (delegate to hooks)
- Reusable UI fragments (extract to components)

**Example:** `DashboardPage` calls `useTaskStatistics`, `useOverdueTasks`, `useMyTasks`, `useUpcomingMeetings`, `useNotifications`, `useUnreadCount` and assembles the dashboard layout.

### 4.2 Hooks (Business Logic & Orchestration)

**Location:** `src/modules/<feature>/hooks/`

Hooks are responsible for:

- Coordinating queries and mutations
- Exposing a minimal, usable API to pages
- Owning local feature state when shared across screen flow
- Hiding transport-level implementation details

Feature hooks use `useApiQuery` / `useApiMutation` wrappers (from `core/hooks/useApi.ts`) that internally delegate to React Query.

**Examples:**

- `useTaskMutations` — create, update, delete, assign, bulk operations
- `useChatHub` — real-time room state via useReducer + SignalR events
- `useTasksPageState` — filter/sort/view state for tasks list

### 4.3 API Files (Data Access Layer)

**Location:** `src/modules/<feature>/api/`

API files are responsible for:

- Constructing and calling REST endpoints
- Normalizing response shapes
- Returning typed `ApiResponse<T>` values

They call the `request<T>()` function from `core/api/api-client.ts`, which wraps Axios and returns a consistent `{ value, isSuccess, isFailure, error }` envelope.

### 4.4 Components (Feature UI)

**Location:** `src/modules/<feature>/components/`

Feature components are responsible for:

- Rendering specific UI sections for the feature
- Receiving data via props
- Being reusable within the module
- NOT fetching data unless explicitly a boundary component

### 4.5 Shared UI

**Location:** `src/shared/components/`

Shared components are stable, generic building blocks used across features. They have no feature domain knowledge. New components should only graduate to `shared/` when they are genuinely reusable and stable.

### 4.6 Core Infrastructure

**Location:** `src/core/`

Core provides infrastructure shared across all features:

- `core/api/` — HTTP, GraphQL, SignalR clients
- `core/auth/` — auth context, auth service, token storage
- `core/hooks/` — generic hooks (useAuth, useDebounce, etc.)
- `core/utils/` — pure utility functions

Feature code depends on `core`, never the other way around.

---

## 5. Dependency Rules

```plain
[ALLOWED]
pages         → hooks, components, core/hooks
hooks         → api, core/hooks, core/utils
api           → core/api, core/types
components    → shared/components, core/hooks
shared        → core/utils
core          → (no feature dependencies)

[FORBIDDEN]
shared        → modules/*
core          → modules/*
api           → pages, components
modules/A     → modules/B (internal implementation)
```

Cross-module interaction (when unavoidable) must go through:

- Public module APIs (`modules/<feature>/index.ts` exports)
- `core` services/hooks
- Backend orchestration

---

## 6. Build System

### 6.1 Vite 8 Configuration

Source: [`vite.config.ts`]

```typescript
// Manual chunks for optimal caching
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        'react-vendor':  ['react', 'react-dom', 'react-router-dom'],
        'query-vendor':  ['@tanstack/react-query'],
        'apollo-vendor': ['@apollo/client', 'graphql'],
        'form-vendor':   ['react-hook-form', 'zod'],
        'icons-vendor':  ['react-icons', 'lucide-react'],
        'ui-vendor':     ['react-hot-toast', 'date-fns'],
        'signalr':       ['@microsoft/signalr'],
        'http-vendor':   ['axios'],
      }
    }
  },
  chunkSizeWarningLimit: 1000, // KB
}
```

### 6.2 Path Aliases

```typescript
// tsconfig.app.json + vite.config.ts
@ → src/
@/components → src/shared/components
@/modules    → src/modules
@/core       → src/core
@/assets     → src/assets
```

### 6.3 Dev Proxy

```typescript
// vite.config.ts proxy settings
'/api'  → backend (REST API forwarding)
'/hubs' → backend (WebSocket forwarding for SignalR)
```

### 6.4 TypeScript Config

Three tsconfig files:

- `tsconfig.json` — references app + node configs
- `tsconfig.app.json` — React app source compilation
- `tsconfig.node.json` — Vite config compilation
- `tsconfig.build.json` — CI/CD build configuration

---

## 7. API Configuration

Source: [`src/core/api/axios.config.ts`] and app config

```text
BASE_URL:  VITE_API_BASE_URL || (dev: '', prod: 'https://localhost:7117')
API_BASE:  ${BASE_URL}/api/v1
GRAPHQL:   ${BASE_URL}/graphql
CHAT_HUB:  /hubs/chat
NOTIF_HUB: /hubs/notifications
Timeout:   30 seconds
Max File:  50MB
```

---

## 8. PWA Strategy

Source: [`vite.config.ts`] — `vite-plugin-pwa`

- **Strategy:** autoUpdate (user gets new version automatically)
- **Workbox:** configured for asset precaching + runtime caching
- **Registration:** only in `PROD` environment AND `window.isSecureContext === true`
- **Purpose:** offline capability for cached routes and assets

---

## 9. Internationalization (i18n)

Source: `src/modules/*/` locale files, `i18next` configuration

- **Languages:** English (en), Vietnamese (vi)
- **Strategy:** lazy-loaded namespaces (each module loads its own translations)
- **Hook:** `useTranslation(namespace)` from `react-i18next`
- **Fallback:** English for missing keys

---

## 10. Accessibility

Source: [`src/core/accessibility/AccessibilityProvider.tsx`]

- `AccessibilityProvider` wraps the entire application at root level
- `useAccessibility()` hook exposes accessibility preferences to components
- `axe-core/cli` runs in CI for automated a11y auditing
- Settings page allows user to configure accessibility preferences

---

## 11. Performance Monitoring

Source: [`src/core/utils/performance.ts`]

```typescript
// Initialized in main.tsx before React renders
PerformanceMonitor.init()
```

- Class-based implementation using `PerformanceObserver`
- Monitors Web Vitals (LCP, FID, CLS, TTFB, etc.)
- `@vitest/ui` provides coverage reporting
- Route-level code splitting reduces initial parse time

---

## 12. Session Management

Source: [`src/core/hooks/useSessionTimeout.ts`], used in `App.tsx`

```typescript
// Monitors user activity events
const events = ['mousedown', 'keydown', 'touchstart', 'scroll']
// 30-minute timeout (APP_CONFIG.SESSION_TIMEOUT)
// On timeout: calls logout() → clears tokens → redirects to /login
// Stable timer ref prevents unnecessary restarts on state updates
```

The session timeout hook is mounted once in `App.tsx`, ensuring it's active for all authenticated screens without duplication.
