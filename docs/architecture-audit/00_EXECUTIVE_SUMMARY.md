# WorkHub.FE — Executive Architecture Summary

**Version:** 1.0  
**Audit Date:** 2025  
**Repository:** WorkHub.FE  
**Framework:** React 19.2.4 + TypeScript 6.0.2  
**Prepared For:** Principal Engineering Team

---

## 1. Application Overview

WorkHub.FE is a modern enterprise-grade single-page application (SPA) powering the WorkHub collaboration platform. It serves as the primary user interface for:

- Task management (creation, assignment, workflow, checklists, labels, blockers)
- Team and organizational collaboration
- Real-time chat with typing indicators, reactions, threads, and pinned messages
- Calendar and event scheduling with conflict detection
- Meeting coordination with agendas, minutes, and attendee management
- File storage and sharing (50MB upload limit)
- Organizational administration with invite flows
- Audit logging and system health monitoring (admin)
- Notification center with real-time updates

The application is built on **React 19** with a modular feature-based architecture, using **TanStack React Query 5** for server state, **Zustand 5** for client state, **SignalR** for real-time communication, and **Tailwind CSS 4** for styling.

---

## 2. Technology Stack Summary

| Category           | Technology              | Version           | Notes                                |
| ------------------ | ----------------------- | ----------------- | ------------------------------------ |
| UI Framework       | React                   | 19.2.4            | Concurrent features, StrictMode      |
| Language           | TypeScript              | 6.0.2             | Strict mode enabled                  |
| Build Tool         | Vite                    | 8                 | Manual chunks, lazy loading          |
| Routing            | React Router            | 7.14              | BrowserRouter, no hash               |
| Server State       | TanStack React Query    | 5.96              | Persisted cache (non-sensitive only) |
| Client State       | Zustand                 | 5.0.12            | 2 stores: uiStore, userStore         |
| GraphQL            | Apollo Client           | 4.1.6             | Provisioned, limited use             |
| Real-time          | @microsoft/signalr      | 10.0.0            | 2 hubs: chat + notifications         |
| HTTP               | Axios                   | 1.14              | Custom interceptors, dedup, retry    |
| Styling            | Tailwind CSS            | 4.2.2             | Utility-first                        |
| Forms              | react-hook-form + zod   | 7.72 + 4.3.6      | Schema-driven validation             |
| i18n               | i18next                 | 26                | EN/VI, lazy-loaded namespaces        |
| Drag & Drop        | @dnd-kit                | —                 | Task checklist reorder               |
| Virtualization     | @tanstack/react-virtual | 3.13              | Large list rendering                 |
| Testing            | Vitest + RTL + MSW      | 4.1 + 16.3 + 2.12 | Unit + integration                   |
| PWA                | vite-plugin-pwa         | —                 | autoUpdate, workbox                  |
| Date Handling      | date-fns                | 4.1               | Date utilities                       |
| Reactive (unclear) | rxjs                    | 7.8               | Present, usage unconfirmed           |

---

## 3. Architectural Approach

The codebase implements a **modular layered architecture** with **feature-based organization**:

```folder
src/
├── modules/          # 14 feature modules (domain boundaries)
│   ├── admin/
│   ├── auditlog/
│   ├── auth/
│   ├── calendar/
│   ├── chat/
│   ├── dashboard/
│   ├── files-storage/
│   ├── meetings/
│   ├── notifications/
│   ├── organizations/
│   ├── settings/
│   ├── tasks/
│   ├── teams/
│   └── users/
├── core/             # Cross-cutting infrastructure
├── shared/           # Reusable UI & utilities
└── router/           # Centralized routing
```

Each feature module follows a consistent internal structure:

```folder
modules/<feature>/
├── api/              # Data access (REST/GraphQL endpoints)
├── components/       # Feature-specific UI
├── hooks/            # Business logic & orchestration
├── pages/            # Screen-level orchestrators
├── types/            # TypeScript definitions
└── validators/       # zod schemas (auth, forms modules)
```

The application bootstrap creates a layered provider hierarchy:

```tsx
ReactDOM.createRoot → <React.StrictMode>
  <Suspense fallback={<Loading fullScreen />}>
    <QueryClientProvider>      // TanStack React Query
      <ApolloProvider>         // Apollo Client / GraphQL
        <AccessibilityProvider> // a11y settings
          <AuthProvider>        // auth state + session
            <App />
          </AuthProvider>
        </AccessibilityProvider>
      </ApolloProvider>
    </QueryClientProvider>
  </Suspense>
```

Source: [`src/main.tsx`]

---

## 4. Key Architectural Strengths

### 4.1 Security-First Token Strategy

Access tokens are stored **in-memory only** via `tokenStore` [`src/core/auth/token.store.ts`]. They never touch `localStorage` or `sessionStorage`, directly mitigating XSS token theft attacks. Only the refresh token is persisted to localStorage — the minimum necessary for session restoration across page reloads.

### 4.2 Layered State Management

The application uses the right tool for each state type:

- **React Query** for all server cache (14 feature domains, staleTime 5min, gcTime 24h)
- **Zustand** for client-owned global state (2 minimal focused stores)
- **Context** for cross-cutting providers (Auth, Accessibility)
- **Local state** for component-scoped UI concerns (modals, active tabs, etc.)

Critically, React Query persistence to localStorage is limited to only `['preferences', 'theme', 'ui']` prefixed keys. All sensitive domains (tasks, chat, users, org, files, audit) are **never persisted**.

### 4.3 Code Splitting and Bundle Strategy

All feature pages are lazy-loaded via `React.lazy()` with a single `requestIdleCallback` preload hint for common routes. Vite manual chunks separate vendor libraries by domain:

- `react-vendor` — react-dom, react-router
- `query-vendor` — @tanstack/react-query
- `apollo-vendor` — @apollo/client, graphql
- `form-vendor` — react-hook-form, zod
- `icons-vendor` — react-icons, lucide-react
- `ui-vendor` — react-hot-toast, date-fns
- `signalr` — @microsoft/signalr
- `http-vendor` — axios

### 4.4 Real-time Architecture

Dual SignalR hubs handle chat and notifications independently:

- Chat hub [`src/modules/chat/signalr/chat.hub.ts`] — handles rooms, messages, typing, reactions
- Notification hub [`src/modules/notifications/signalr/notification.hub.ts`] — handles user notifications

Both hubs use `withAutomaticReconnect()` and handle backward-compatible dual event names.

### 4.5 Modular Feature Isolation

14 feature modules with clear boundaries prevent cross-feature coupling. Dependency direction is enforced: `pages → hooks → api`, with shared components at the bottom of the dependency graph.

### 4.6 Accessibility & i18n First-Class

`AccessibilityProvider` wraps the entire application at bootstrap level. i18next with lazy-loaded namespaces for EN/VI supports internationalization. `axe-core/cli` runs in CI for accessibility validation.

### 4.7 PWA Support

Service Worker registered in production only (`window.isSecureContext`). Auto-update strategy with workbox caching enables offline-capable functionality.

---

## 5. Key Architectural Risks

| #   | Risk                                                                            | Severity | Location                                            |
| --- | ------------------------------------------------------------------------------- | -------- | --------------------------------------------------- |
| 1   | DashboardPage triggers 6 parallel queries on mount                              | Medium   | `modules/dashboard/pages/DashboardPage`             |
| 2   | ChatHub is a class-based singleton, not React-lifecycle-aware                   | Medium   | `modules/chat/signalr/chat.hub.ts`                  |
| 3   | `useNotificationHub` reads `userStore.profile?.id` (can be null on first mount) | Medium   | `modules/notifications/hooks/useNotificationHub.ts` |
| 4   | `tokenStore` is module-level mutable state, not React-aware                     | Low-Med  | `core/auth/token.store.ts`                          |
| 5   | Apollo Client provisioned but nearly unused (only `useTasksGraphQL`)            | Low      | `core/api/graphql.config.ts`                        |
| 6   | `rxjs` dependency with usage unconfirmed                                        | Low      | `package.json`                                      |
| 7   | `auth.service.ts saveUser()` writes user profile to localStorage                | Low      | `core/auth/auth.service.ts`                         |
| 8   | Sidebar `isCollapsed` naming is inverted (true = expanded)                      | Low      | `shared/components/layout/Sidebar.tsx`              |
| 9   | DashboardPage has 9 inline `isPending/isLoading` checks — borderline "god page" | Low      | `modules/dashboard/pages/DashboardPage`             |
| 10  | Fake route progress bar (setTimeout-based) not tied to actual load timing       | Low      | `shared/components/layout/AppLayout.tsx`            |
| 11  | notificationHub joins user group only when `userStore.profile?.id` resolves     | Medium   | `modules/notifications/signalr/notification.hub.ts` |

---

## 6. Feature Completeness Matrix

| Module        | REST API | GraphQL    | Real-time  | Admin-only | Status |
| ------------- | -------- | ---------- | ---------- | ---------- | ------ |
| auth          | ✅       | ❌         | ❌         | ❌         | Active |
| dashboard     | ✅       | ❌         | ❌         | ❌         | Active |
| tasks         | ✅       | ✅ Partial | ❌         | ❌         | Active |
| chat          | ✅       | ❌         | ✅ SignalR | ❌         | Active |
| notifications | ✅       | ❌         | ✅ SignalR | ❌         | Active |
| calendar      | ✅       | ❌         | ❌         | ❌         | Active |
| meetings      | ✅       | ❌         | ❌         | ❌         | Active |
| organizations | ✅       | ❌         | ❌         | Partial    | Active |
| teams         | ✅       | ❌         | ❌         | ❌         | Active |
| users         | ✅       | ❌         | ❌         | Partial    | Active |
| files-storage | ✅       | ❌         | ❌         | ❌         | Active |
| admin         | ✅       | ❌         | ❌         | ✅         | Active |
| auditlog      | ✅       | ❌         | ❌         | ✅         | Active |
| settings      | ✅       | ❌         | ❌         | ❌         | Active |

---

## 7. Architectural Compliance Score

| Principle                  | Score | Notes                                                           |
| -------------------------- | ----- | --------------------------------------------------------------- |
| Feature isolation          | 9/10  | 14 modules well-bounded; minimal cross-feature leakage          |
| State hygiene              | 8/10  | Query persistence controls excellent; minor profile duplication |
| Security posture           | 9/10  | In-memory access token is industry best practice                |
| Code splitting             | 9/10  | All pages lazy; vendor chunks well-organized                    |
| Naming conventions         | 8/10  | Consistent; one noted Sidebar inversion                         |
| Dependency direction       | 9/10  | Layers respected throughout                                     |
| Real-time architecture     | 7/10  | Singleton concerns for ChatHub lifecycle                        |
| Error handling             | 8/10  | Axios interceptors comprehensive; boundary components present   |
| Test coverage architecture | 7/10  | Framework (Vitest + RTL + MSW) in place; coverage depth unknown |
| Build optimization         | 9/10  | Manual chunks + lazy pages well-structured                      |

**Overall: 8.3/10 — Architecturally sound with targeted improvements recommended**

---

## 8. Priority Recommendations

### Immediate (Sprint 1–2)

1. **Fix notification hub profile dependency** — `useNotificationHub` should read from `authContext.user.id` not `userStore.profile?.id` to avoid race condition on first mount
2. **Extract `useDashboardData` hook** — consolidate 9 loading checks and 6 queries from `DashboardPage` into a single orchestration hook
3. **Document ChatHub singleton lifecycle** — add explicit destroy-on-logout logic to prevent stale connections across user sessions

### Short-term (Quarter 1)

4. **Audit Apollo Client usage** — either expand GraphQL coverage (tasks, organizations) or remove the dependency to reduce bundle complexity
5. **Audit rxjs usage** — locate all imports and remove if it's unused infrastructure
6. **Rename Sidebar `isCollapsed` → `isExpanded`** — eliminate the inverted boolean that confuses contributors

### Medium-term (Quarter 2)

7. **Implement Dashboard suspense boundaries** — use React Suspense per section to prevent total waterfall on slow connections
8. **Add architecture tests** — use dependency-cruiser or jest module boundary tests to prevent future cross-module internal imports
9. **Improve progress bar** — connect route progress indicator to actual navigation/query timing via React Router pending state

---

## 9. Document Map

| Document                                                                     | Focus Area                                           |
| ---------------------------------------------------------------------------- | ---------------------------------------------------- |
| [01_FRONTEND_ARCHITECTURE.md](./01_FRONTEND_ARCHITECTURE.md)                 | Overall structure, bootstrap, layer responsibilities |
| [02_FEATURE_MODULE_ANALYSIS.md](./02_FEATURE_MODULE_ANALYSIS.md)             | All 14 modules with APIs and hooks                   |
| [03_ROUTING_ARCHITECTURE.md](./03_ROUTING_ARCHITECTURE.md)                   | Route tree, guards, lazy loading strategy            |
| [04_COMPONENT_ARCHITECTURE.md](./04_COMPONENT_ARCHITECTURE.md)               | Component hierarchy, shared components               |
| [05_STATE_MANAGEMENT_ARCHITECTURE.md](./05_STATE_MANAGEMENT_ARCHITECTURE.md) | All state layers: RQ, Zustand, Context               |
| [06_API_INTEGRATION_ARCHITECTURE.md](./06_API_INTEGRATION_ARCHITECTURE.md)   | HTTP, GraphQL, SignalR integration                   |
| [07_AUTH_ARCHITECTURE.md](./07_AUTH_ARCHITECTURE.md)                         | Token strategy, auth flows, session management       |
| [08_BUSINESS_FLOWS.md](./08_BUSINESS_FLOWS.md)                               | Key user journeys end-to-end                         |
| [09_RUNTIME_EXECUTION_FLOWS.md](./09_RUNTIME_EXECUTION_FLOWS.md)             | App bootstrap, session restore, navigation           |
| [10_PERFORMANCE_ANALYSIS.md](./10_PERFORMANCE_ANALYSIS.md)                   | Bundle analysis, caching, virtualization             |
| [11_SECURITY_AUDIT.md](./11_SECURITY_AUDIT.md)                               | Security posture, XSS mitigations, risks             |
| [12_TECHNICAL_DEBT.md](./12_TECHNICAL_DEBT.md)                               | Full tech debt register with remediation             |

---

## 10. Diagram Index

All architecture diagrams are located in [`./mermaid/`](./mermaid/):

| Diagram                      | Type            | Description                  |
| ---------------------------- | --------------- | ---------------------------- |
| frontend-overview.mmd        | graph TD        | Overall architecture layers  |
| routing-graph.mmd            | flowchart TD    | Complete route tree          |
| component-hierarchy.mmd      | graph TD        | Component composition        |
| feature-dependency-graph.mmd | graph TD        | Module dependencies          |
| state-flow.mmd               | flowchart TD    | State management flow        |
| api-flow.mmd                 | sequenceDiagram | API request lifecycle        |
| rendering-topology.mmd       | graph TD        | Rendering layers             |
| shared-component-graph.mmd   | graph TD        | Shared component catalog     |
| auth-flow.mmd                | sequenceDiagram | Auth, token, session flows   |
| realtime-event-flow.mmd      | sequenceDiagram | SignalR event handling       |
| form-submission-flow.mmd     | sequenceDiagram | Form validation & submission |
| upload-flow.mmd              | sequenceDiagram | File upload lifecycle        |
| dashboard-flow.mmd           | sequenceDiagram | Dashboard data loading       |
| search-filter-flow.mmd       | flowchart TD    | Search & filter state        |
| notification-flow.mmd        | sequenceDiagram | Notification delivery        |
| admin-flow.mmd               | flowchart TD    | Admin access & features      |
| cache-invalidation-flow.mmd  | flowchart TD    | React Query invalidation     |
| runtime-execution-flow.mmd   | sequenceDiagram | App startup sequence         |
| deployment-topology.mmd      | graph TD        | Build & deploy topology      |
| task-lifecycle-flow.mmd      | flowchart TD    | Task state machine           |
