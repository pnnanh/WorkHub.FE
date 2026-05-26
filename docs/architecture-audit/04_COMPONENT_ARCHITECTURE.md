# WorkHub.FE — Component Architecture

**Document Version:** 1.0  
**Scope:** Component hierarchy, shared component catalog, layout components, naming conventions, error boundary strategy

---

## 1. Component Architecture Philosophy

WorkHub.FE follows a **three-tier component model**:

```
Tier 1: Pages          — Screen orchestrators (modules/<feature>/pages/)
Tier 2: Feature Comps  — Domain-specific UI (modules/<feature>/components/)
Tier 3: Shared UI      — Generic building blocks (shared/components/)
```

Data flows from Pages → Feature Components → Shared UI via props. Components do not reach "up" or "across" module boundaries.

---

## 2. Component Hierarchy

### 2.1 Application Shell

```
main.tsx
└── React.StrictMode
    └── Suspense [fallback: Loading fullScreen]
        └── QueryClientProvider
            └── ApolloProvider
                └── AccessibilityProvider
                    └── AuthProvider
                        └── App
                            ├── DialogProvider
                            ├── PreferencesSync (no UI)
                            └── AppRouter
                                └── BrowserRouter
                                    └── Routes
                                        ├── [public routes]
                                        └── PrivateRoute
                                            └── AppLayout
                                                ├── Header
                                                ├── Sidebar
                                                ├── main
                                                │   └── [Page Outlet]
                                                └── Footer
```

### 2.2 AppLayout [`src/shared/components/layout/AppLayout.tsx`]

```
AppLayout
├── ProgressBar (route-change indicator, setTimeout-based)
├── Header
│   ├── Logo / brand mark
│   ├── Navigation controls
│   └── User menu / notifications badge
├── Sidebar
│   ├── NavSection: General
│   │   ├── NavItem: Dashboard
│   │   ├── NavItem: Calendar
│   │   ├── NavItem: Organizations
│   │   ├── NavItem: Teams
│   │   ├── NavItem: Tasks
│   │   ├── NavItem: Meetings
│   │   ├── NavItem: Chat
│   │   └── NavItem: Files
│   ├── NavSection: Admin (Admin role only)
│   │   ├── NavItem: Users
│   │   └── NavItem: Audit Log
│   ├── NavSection: Settings
│   │   ├── NavItem: Notifications
│   │   └── NavItem: Settings
│   └── ProfileSection
│       ├── UserAvatar
│       ├── UserName
│       └── DropdownButton (logout + profile link)
├── main [<Outlet />]
└── Footer
```

---

## 3. Shared Component Catalog

**Location:** `src/shared/components/`

### 3.1 Layout Components

| Component   | Location               | Responsibility                                     |
| ----------- | ---------------------- | -------------------------------------------------- |
| `AppLayout` | `layout/AppLayout.tsx` | Full app shell: Header + Sidebar + Outlet + Footer |
| `Header`    | `layout/Header.tsx`    | Top navigation bar                                 |
| `Sidebar`   | `layout/Sidebar.tsx`   | Collapsible side navigation (role-aware)           |
| `Footer`    | `layout/Footer.tsx`    | Bottom footer bar                                  |

### 3.2 Error Components

| Component          | Location                      | Route        |
| ------------------ | ----------------------------- | ------------ |
| `ErrorBoundary`    | `errors/ErrorBoundary.tsx`    | Wraps router |
| `UnauthorizedPage` | `errors/UnauthorizedPage.tsx` | `/401`       |
| `ForbiddenPage`    | `errors/ForbiddenPage.tsx`    | `/403`       |
| `NotFoundPage`     | `errors/NotFoundPage.tsx`     | `/404`       |
| `ServerErrorPage`  | `errors/ServerErrorPage.tsx`  | `/500`       |

### 3.3 Feedback Components

| Component | Location               | Props                  |
| --------- | ---------------------- | ---------------------- |
| `Loading` | `feedback/Loading.tsx` | `fullScreen?: boolean` |

Used in:

- `main.tsx` Suspense fallback: `<Loading fullScreen />`
- Throughout pages during query loading states

### 3.4 UI Primitives

| Component        | Location                | Description                |
| ---------------- | ----------------------- | -------------------------- |
| `Card`           | `ui/Card.tsx`           | Container card             |
| `CardContent`    | `ui/CardContent.tsx`    | Card body                  |
| `CardHeader`     | `ui/CardHeader.tsx`     | Card header section        |
| `CardTitle`      | `ui/CardTitle.tsx`      | Card title text            |
| `Badge`          | `ui/Badge.tsx`          | Status/count badge         |
| `Button`         | `ui/Button.tsx`         | Primary action button      |
| `Tooltip`        | `ui/Tooltip.tsx`        | Hover tooltip              |
| `DropdownButton` | `ui/DropdownButton.tsx` | Button with dropdown menu  |
| `DialogProvider` | `ui/DialogProvider.tsx` | Portal-based dialog system |

### 3.5 Form Components

| Component            | Location | Description             |
| -------------------- | -------- | ----------------------- |
| Form building blocks | `forms/` | Generic form primitives |

Used with `react-hook-form` + `zod` validation throughout the application.

---

## 4. Layout Component Detail

### 4.1 Sidebar [`src/shared/components/layout/Sidebar.tsx`]

```typescript
// State (local to Sidebar)
const [isCollapsed, setIsCollapsed] = useState(true) // ⚠️ true = EXPANDED (naming inversion)

// Role-based nav sections
const { user } = useAuth()
const isAdmin = user?.roles?.includes('Admin')

// Renders:
// - navItems: general navigation
// - adminItems: admin-only (conditional on isAdmin)
// - settingItems: settings navigation
// - Profile section with DropdownButton for logout
```

**⚠️ Known Issue:** `isCollapsed` defaults to `true` which means EXPANDED. The boolean is inverted from its name. See `12_TECHNICAL_DEBT.md` Item #8.

**Mobile behavior:**

- Sidebar is an overlay on mobile (not a fixed sidebar)
- `isMobileSidebarOpen` controls visibility
- Backdrop blur applied when open

### 4.2 AppLayout Responsive Logic

```
Desktop (lg+):
├── Sidebar: fixed, always visible, width controlled by isCollapsed
└── main: margin-left adapts to sidebar width

Mobile (<lg):
├── Sidebar: position:fixed, overlay, z-index above content
├── Backdrop: blur overlay when sidebar open
└── main: full width
```

---

## 5. Provider Components

### 5.1 `DialogProvider` [`src/shared/components/ui/DialogProvider.tsx`]

Wraps `App` to provide a portal-based dialog system. Components throughout the app can trigger dialogs without prop drilling via context.

```tsx
// Usage anywhere in the tree:
const { openDialog, closeDialog } = useDialog()
openDialog(<ConfirmDeleteModal onConfirm={handleDelete} />)
```

### 5.2 `AccessibilityProvider` [`src/core/accessibility/AccessibilityProvider.tsx`]

Provides accessibility preferences (font size, contrast, motion) to all components via context.

```tsx
const { reducedMotion, highContrast } = useAccessibility()
```

### 5.3 `AuthProvider` [`src/core/auth/auth.context.tsx`]

Manages authentication state and exposes it via `AuthContext`:

```typescript
interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  login: (credentials) => Promise<void>
  logout: () => Promise<void>
}
```

### 5.4 `PreferencesSync` [`src/core/preferences/PreferencesSync.tsx`]

Renders nothing. On mount, fetches user preferences from the server and syncs them to `uiStore` (Zustand). Runs once after authentication.

---

## 6. Feature Component Patterns

### 6.1 Smart vs Dumb Components

Feature modules use a combination:

**Smart (Container) Components:**

- Pages — call hooks, assemble layout
- Boundary components — fetch their own data when explicitly needed

**Dumb (Presentational) Components:**

- Most feature components — receive data via props
- Shared UI primitives — purely presentational

### 6.2 Component with Hook Extraction

When a component grows complex, logic is extracted to a co-located hook:

```tsx
// BEFORE (god component)
const TasksPage = () => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState(null);
  const [viewMode, setViewMode] = useState('list');
  // ... many more states and queries
};

// AFTER (hook extraction)
const TasksPage = () => {
  const { search, filter, viewMode, setSearch, ... } = useTasksPageState();
  const { tasks, isLoading } = useTasks({ search, filter });
  // Page is now orchestrating, not managing logic
};
```

This pattern is used in:

- `TasksPage` → `useTasksPageState` + `useTasks`
- `ChatPage` → `useChatPageState` + `useChatHub` + `useChatMessages`

---

## 7. Component Naming Conventions

### 7.1 Feature Components

```
<Domain><Concept>
TaskList
TaskCard
TaskDetailHeader
ChatComposer
ChatMessageList
ChatRoomPanel
OrganizationMemberRow
MeetingAttendeeList
```

### 7.2 Shared Components

```
<Generic concept>
Button
Card / CardHeader / CardContent / CardTitle
Badge
Tooltip
Loading
ErrorBoundary
```

### 7.3 Page Components

```
<Domain>Page (or <Domain><Qualifier>Page)
TasksPage
TaskDetailPage
MyTasksPage
ChatPage
AdminDashboardPage
OrganizationSettingsPage
```

---

## 8. Error Boundary Strategy

### 8.1 Router-Level Boundary

```tsx
// src/router/index.tsx
<BrowserRouter>
  <ErrorBoundary>
    {' '}
    // catches render errors in route components
    <Routes>...</Routes>
  </ErrorBoundary>
</BrowserRouter>
```

Displays a fallback UI when an uncaught render error occurs.

### 8.2 React Query Error States

React Query handles async errors via `isError` + `error` in query results:

```tsx
const { data, isError, error } = useTask(id)
if (isError) return <ErrorCard message={error.message} onRetry={refetch} />
```

### 8.3 HTTP Error → Route Navigation

Axios response interceptor maps specific HTTP errors to route navigations:

| Error                       | Navigation                               |
| --------------------------- | ---------------------------------------- |
| 401 (after refresh failure) | Auth session expired → logout → `/login` |
| 403 (org access)            | Clear org context                        |
| 403 (route-level)           | `PrivateRoute` → `/403`                  |

---

## 9. Virtualization

**Library:** `@tanstack/react-virtual 3.13`  
**Location:** Used in feature components with large lists

Applied when lists can have many items (e.g., chat message history, task lists in board view). `useVirtualizer` from `@tanstack/react-virtual` renders only visible rows.

```tsx
// Pattern (likely in chat message list or task board):
const virtualizer = useVirtualizer({
  count: messages.length,
  getScrollElement: () => scrollRef.current,
  estimateSize: () => 60,
})
```

---

## 10. Drag and Drop

**Library:** `@dnd-kit`  
**Usage:** Task checklist item reordering  
**Location:** `src/modules/tasks/components/`

```tsx
// Task checklist with draggable items
<DndContext onDragEnd={handleDragEnd}>
  <SortableContext items={checklistItems}>
    {checklistItems.map((item) => (
      <SortableChecklistItem key={item.id} item={item} />
    ))}
  </SortableContext>
</DndContext>
```

---

## 11. i18n in Components

All user-facing text uses `useTranslation(namespace)` from `react-i18next`:

```tsx
const { t } = useTranslation('tasks')

return (
  <Button>{t('tasks.create.label')}</Button> // "Create Task" / "Tạo nhiệm vụ"
)
```

Namespaces are lazy-loaded per module, preventing translation files from bloating the initial bundle.

---

## 12. Component Testing Approach

Source: `src/**/*.test.tsx` files, MSW handlers

**Testing Stack:**

- **Vitest 4.1** — test runner
- **React Testing Library 16.3** — component rendering + user interaction
- **MSW 2.12** — API mocking at network level

**Testing Philosophy:**

- Prefer behavioral tests over snapshot tests
- Test components through user interactions (`userEvent`)
- Mock API calls via MSW handlers (not axios mocks)
- Custom render utilities wrap components with necessary providers

```tsx
// Custom render (likely in src/test-utils.tsx)
const customRender = (ui: ReactElement, options?: RenderOptions) =>
  render(ui, {
    wrapper: ({ children }) => <TestProviders>{children}</TestProviders>,
    ...options,
  })
```
