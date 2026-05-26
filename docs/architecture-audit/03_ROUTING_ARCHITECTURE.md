# WorkHub.FE — Routing Architecture

**Document Version:** 1.0  
**Scope:** React Router 7.14 route tree, guards, lazy loading, error pages, deep links

---

## 1. Router Configuration

**Source:** [`src/router/index.tsx`]  
**Strategy:** `BrowserRouter` (HTML5 history API, no hash routing)  
**Error Handling:** Top-level `ErrorBoundary` wraps the entire router

```tsx
<BrowserRouter>
  <ErrorBoundary>
    <Routes>
      {/* Public routes */}
      {/* Protected routes */}
      {/* Error routes */}
    </Routes>
  </ErrorBoundary>
</BrowserRouter>
```

---

## 2. Route Tree

### 2.1 Root Redirect

```
/ → Navigate to /dashboard
```

### 2.2 Public Routes (No Authentication Required)

All public routes are **eagerly loaded** (no `React.lazy`) to ensure fastest possible time-to-interactive for unauthenticated users.

| Path               | Component            | Notes |
| ------------------ | -------------------- | ----- |
| `/login`           | `LoginPage`          | Eager |
| `/register`        | `RegisterPage`       | Eager |
| `/forgot-password` | `ForgotPasswordPage` | Eager |
| `/reset-password`  | `ResetPasswordPage`  | Eager |
| `/verify-email`    | `VerifyEmailPage`    | Eager |

### 2.3 Protected Routes (Authentication Required)

All protected routes are wrapped in `PrivateRoute` (checks `isAuthenticated`). When authenticated, they render within `AppLayout` (Header + Sidebar + Footer + main Outlet).

**General User Routes (Lazy Loaded):**

| Path                 | Component            | Access Level                       |
| -------------------- | -------------------- | ---------------------------------- |
| `/dashboard`         | `DashboardPage`      | All auth (EAGER — default landing) |
| `/profile`           | `ProfilePage`        | All auth                           |
| `/organizations/:id` | `OrganizationPage`   | Org members                        |
| `/teams`             | `TeamsPage`          | All auth                           |
| `/teams/:id`         | `TeamDetailPage`     | All auth                           |
| `/tasks`             | `TasksPage`          | All auth                           |
| `/tasks/my-tasks`    | `MyTasksPage`        | All auth                           |
| `/tasks/:id`         | `TaskDetailPage`     | All auth                           |
| `/calendar`          | `CalendarPage`       | All auth                           |
| `/calendar/:id`      | `EventDetailPage`    | All auth                           |
| `/meetings`          | `MeetingsPage`       | All auth                           |
| `/meetings/:id`      | `MeetingDetailPage`  | All auth                           |
| `/chat`              | `ChatPage`           | All auth                           |
| `/chat/:roomId`      | `ChatPage`           | All auth (same component)          |
| `/notifications`     | `NotificationCenter` | All auth                           |
| `/files`             | `FilesPage`          | All auth                           |
| `/settings`          | `SettingsPage`       | All auth                           |

**Admin-Only Routes (Lazy Loaded):**

All wrapped in `PrivateRoute requiredRoles=['Admin']`:

| Path                          | Component                  |
| ----------------------------- | -------------------------- |
| `/admin`                      | `AdminDashboardPage`       |
| `/users`                      | `UsersListPage`            |
| `/users/:id`                  | `UserDetailPage`           |
| `/organizations`              | `OrganizationsPage`        |
| `/organizations/:id/settings` | `OrganizationSettingsPage` |
| `/audit-log`                  | `AuditLogPage`             |
| `/system/health`              | `SystemHealthPage`         |
| `/system/ui-components-demo`  | `UiComponentsDemoPage`     |

**Deep Link Routes:**

| Path                                     | Component                | Notes              |
| ---------------------------------------- | ------------------------ | ------------------ |
| `/invitations/:organizationId/:inviteId` | `InvitationResponsePage` | PrivateRoute, Lazy |

### 2.4 Error Routes

| Path   | Component          | HTTP Equivalent  |
| ------ | ------------------ | ---------------- |
| `/401` | `UnauthorizedPage` | 401 Unauthorized |
| `/403` | `ForbiddenPage`    | 403 Forbidden    |
| `/404` | `NotFoundPage`     | 404 Not Found    |
| `/500` | `ServerErrorPage`  | 500 Server Error |

Error pages are in `src/shared/components/errors/`. A catch-all `*` route redirects to `/404`.

---

## 3. Route Guards

### 3.1 `PrivateRoute` Component [`src/router/PrivateRoute.tsx`]

```tsx
const PrivateRoute = ({ requiredRoles }: { requiredRoles?: Role[] }) => {
  const { isAuthenticated, isLoading, user } = useAuth()

  // Show spinner while auth state resolves (session restore in progress)
  if (isLoading) return <LoadingSpinner />

  // Not authenticated → redirect to login with return path
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Role check — redirect to 403 if insufficient permissions
  if (requiredRoles && !user.roles.some((r) => requiredRoles.includes(r))) {
    return <Navigate to="/403" replace />
  }

  // Render the matched child route
  return <Outlet />
}
```

### 3.2 Guard Behavior Matrix

| Scenario                                                 | Guard Response                                                   |
| -------------------------------------------------------- | ---------------------------------------------------------------- |
| `isLoading=true`                                         | Render loading spinner (session restore pending)                 |
| `isAuthenticated=false`                                  | `Navigate to="/login"` with `state.from` for post-login redirect |
| `isAuthenticated=true, no requiredRoles`                 | Render `<Outlet />`                                              |
| `isAuthenticated=true, has requiredRoles, role match`    | Render `<Outlet />`                                              |
| `isAuthenticated=true, has requiredRoles, no role match` | `Navigate to="/403"`                                             |

### 3.3 Two-Layer Authorization

The application enforces authorization at two levels:

**Level 1 — Authentication (PrivateRoute):**  
All protected routes check `isAuthenticated` from `useAuth()` [`src/core/hooks/useAuth.ts`].

**Level 2 — Role Authorization (PrivateRoute + requiredRoles):**  
Admin routes check `user.roles.includes('Admin')`. Role data comes from the authenticated user profile loaded by `AuthProvider`.

---

## 4. Lazy Loading Strategy

### 4.1 `React.lazy()` Pattern

All feature pages except the auth pages and `DashboardPage` are lazy-loaded:

```tsx
// Example from router/index.tsx
const TasksPage = lazy(() => import('../modules/tasks/pages/TasksPage'))
const ChatPage = lazy(() => import('../modules/chat/pages/ChatPage'))
const NotificationCenter = lazy(() => import('../modules/notifications/pages/NotificationCenter'))
// ... etc
```

### 4.2 Eager vs Lazy Decision Matrix

| Route                      | Strategy | Rationale                                     |
| -------------------------- | -------- | --------------------------------------------- |
| `/login`, `/register` etc. | Eager    | Fastest auth page load; first user touchpoint |
| `/dashboard`               | Eager    | Default post-login landing; critical path     |
| All other routes           | Lazy     | Deferred JS parsing; progressive loading      |

### 4.3 Suspense Boundary

The root `Suspense` in `main.tsx` catches all lazy page loading states:

```tsx
<Suspense fallback={<Loading fullScreen />}>{/* All routes, including lazy pages */}</Suspense>
```

The `Loading` component renders a full-screen spinner during initial chunk download.

### 4.4 Idle-Time Preloading

```typescript
// main.tsx — fires after browser idle (max 2s delay)
requestIdleCallback(() => preloadCommonRoutes(), { timeout: 2000 })
```

`preloadCommonRoutes()` pre-imports the most commonly visited lazy pages to warm up the module cache before users navigate there.

---

## 5. Layout Integration

### 5.1 AppLayout Wrapping

All protected routes render inside `AppLayout` [`src/shared/components/layout/AppLayout.tsx`]:

```
<PrivateRoute>
  <AppLayout>             ← Header + Sidebar + Footer
    <main>
      <Outlet />          ← Feature page renders here
    </main>
  </AppLayout>
</PrivateRoute>
```

### 5.2 AppLayout Route Progress Bar

**Source:** [`src/shared/components/layout/AppLayout.tsx`]

AppLayout renders a fake route-change progress bar on navigation:

- `setTimeout(90ms)` → 20% progress
- `setTimeout(260ms)` → 70% progress
- `setTimeout(420ms)` → hide

⚠️ **Tech Debt:** This is not tied to actual navigation/chunk load timing. It uses fixed delays regardless of actual network conditions. See `12_TECHNICAL_DEBT.md` Item #10.

### 5.3 Responsive Layout

- **Desktop:** Fixed sidebar visible alongside main content (`hidden lg:flex`)
- **Mobile:** Overlay sidebar with backdrop blur, controlled by `isMobileSidebarOpen` state

---

## 6. Sidebar Navigation Structure

**Source:** [`src/shared/components/layout/Sidebar.tsx`]

The Sidebar renders navigation sections based on user role:

**General Section (all authenticated users):**

- Dashboard (`/dashboard`)
- Calendar (`/calendar`)
- Organizations (`/organizations/:id` — active org)
- Teams (`/teams`)
- Tasks (`/tasks`)
- Meetings (`/meetings`)
- Chat (`/chat`)
- Files (`/files`)

**Admin Section (Admin role only):**

- Users (`/users`)
- Audit Log (`/audit-log`)

**Settings Section:**

- Notifications (`/notifications`)
- Settings (`/settings`)

**Profile Section:**

- User avatar + name
- Logout dropdown (`DropdownButton`)

The Sidebar uses `useAuth()` to read `user.roles` for admin section visibility.

---

## 7. Navigation State Preservation

### 7.1 Return-to-URL After Login

When an unauthenticated user navigates to a protected route:

```tsx
// In PrivateRoute:
;<Navigate to="/login" state={{ from: location }} replace />

// In LoginPage (after successful login):
const from = location.state?.from?.pathname || '/dashboard'
navigate(from, { replace: true })
```

### 7.2 Chat Route Deduplication

`/chat` and `/chat/:roomId` use the **same `ChatPage` component**. The component reads `useParams().roomId` to determine which room to display (or shows room list if no roomId).

---

## 8. Deep Link: Organization Invitation

**Route:** `/invitations/:organizationId/:inviteId`  
**Component:** `InvitationResponsePage` (lazy)  
**Guard:** `PrivateRoute` (user must be authenticated to respond to invite)

Flow:

1. User receives email with invitation link
2. Link navigates to `/invitations/{orgId}/{inviteId}`
3. PrivateRoute checks authentication:
   - Not authenticated → redirect to `/login` with return URL
   - Authenticated → render `InvitationResponsePage`
4. Page fetches invitation details using `organizationId` + `inviteId` params
5. User accepts/declines → API call → redirect to org or home

---

## 9. Error Boundary Strategy

### 9.1 Router-Level Error Boundary

```tsx
<BrowserRouter>
  <ErrorBoundary>
    {' '}
    {/* Catches unhandled render errors */}
    <Routes>...</Routes>
  </ErrorBoundary>
</BrowserRouter>
```

Catches JavaScript errors during route rendering and displays a fallback UI.

### 9.2 HTTP Error Code → Route Mapping

The axios response interceptor translates HTTP errors to navigation events:

| HTTP Status             | Action                                                             |
| ----------------------- | ------------------------------------------------------------------ |
| 401 (refresh fails)     | Dispatch `auth:session-expired` → AuthProvider → logout → `/login` |
| 403 (Org Access Denied) | Dispatch `auth:org-access-denied` → clear org context              |
| 403 (role)              | `PrivateRoute` → `Navigate to="/403"`                              |
| Network error           | Exponential backoff retry (GET only, max 3 attempts)               |

---

## 10. Route-Level Code Splitting Summary

```
Initial Bundle (eager):
├── main.tsx (bootstrap)
├── app.tsx (shell)
├── router/index.tsx (route tree definitions)
├── shared/components/layout/* (AppLayout, Header, Sidebar, Footer)
├── modules/auth/pages/* (LoginPage, RegisterPage, etc.)
├── modules/dashboard/pages/DashboardPage
└── vendor chunks (react, router, query, etc.)

Lazy Chunks (on-demand):
├── modules/profile/pages/ProfilePage
├── modules/tasks/pages/TasksPage
├── modules/tasks/pages/TaskDetailPage
├── modules/tasks/pages/MyTasksPage
├── modules/chat/pages/ChatPage
├── modules/notifications/pages/NotificationCenter
├── modules/calendar/pages/CalendarPage
├── modules/calendar/pages/EventDetailPage
├── modules/meetings/pages/MeetingsPage
├── modules/meetings/pages/MeetingDetailPage
├── modules/organizations/pages/*
├── modules/teams/pages/*
├── modules/users/pages/*
├── modules/files-storage/pages/FilesPage
├── modules/settings/pages/SettingsPage
├── modules/admin/pages/*
├── modules/auditlog/pages/AuditLogPage
└── modules/users/pages/InvitationResponsePage (deeplink)
```
