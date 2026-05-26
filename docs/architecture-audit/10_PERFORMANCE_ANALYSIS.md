# WorkHub.FE — Performance Analysis

**Document Version:** 1.0  
**Scope:** Bundle analysis, code splitting, React Query caching strategy, virtualization, PWA, identified bottlenecks

---

## 1. Performance Architecture Overview

WorkHub.FE employs multiple complementary performance strategies:

| Strategy             | Mechanism                            | Impact                              |
| -------------------- | ------------------------------------ | ----------------------------------- |
| Code splitting       | `React.lazy()` + Vite chunks         | Reduces initial JS parse time       |
| Lazy route loading   | All feature pages lazy-loaded        | Deferred download until needed      |
| Idle preloading      | `requestIdleCallback()`              | Warms cache during quiet moments    |
| Server state caching | React Query (staleTime: 5min)        | Avoids redundant API calls          |
| Cache persistence    | localStorage (non-sensitive)         | Instant UI on return visits         |
| PWA / Workbox        | Service Worker in production         | Offline access + asset caching      |
| Virtual lists        | `@tanstack/react-virtual`            | Handles large lists efficiently     |
| Background refetch   | React Query's stale-while-revalidate | Fresh data without loading spinners |
| GET deduplication    | Axios in-flight request sharing      | Prevents duplicate network calls    |

---

## 2. Bundle Architecture

### 2.1 Chunk Strategy

**Source:** [`vite.config.ts`]

```typescript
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
```

**Rationale for this chunking:**

- `react-vendor` — Most stable, longest browser cache lifetime
- `query-vendor` — Changes independently of UI
- `apollo-vendor` — Large (~35KB+), infrequently updated
- `signalr` — Changes only with backend protocol updates
- `form-vendor` — Changes when form requirements change
- `icons-vendor` — Rarely changes; large icon set

Each vendor chunk can be individually cached by the browser/CDN. When the app updates, only the chunks that changed need re-downloading.

### 2.2 Chunk Size Configuration

```typescript
chunkSizeWarningLimit: 1000 // KB (1MB threshold)
```

⚠️ **Risk:** The `apollo-vendor` chunk is large for minimal use. `icons-vendor` may be large if many icons are imported. Tree-shaking effectiveness depends on import style (`import { FiUser }` not `import * as Icons`).

### 2.3 Initial Bundle Composition

```
Critical path (always downloaded):
├── index.html
├── react-vendor.[hash].js      (React + Router)
├── main.[hash].js              (App bootstrap)
├── shared components           (Layout, ErrorBoundary)
└── auth pages (eager)          (LoginPage, RegisterPage, etc.)

Always downloaded but not critical path:
├── query-vendor.[hash].js      (React Query)
├── apollo-vendor.[hash].js     (Apollo — ⚠️ loaded for all users)
├── http-vendor.[hash].js       (Axios)
└── form-vendor.[hash].js       (react-hook-form + zod)

Downloaded on demand:
├── features/tasks.[hash].js    (TasksPage, TaskDetailPage, MyTasksPage)
├── features/chat.[hash].js     (ChatPage)
├── features/notifications.[hash].js
├── features/calendar.[hash].js
├── features/meetings.[hash].js
├── features/organizations.[hash].js
├── features/teams.[hash].js
├── features/users.[hash].js
├── features/files.[hash].js
├── features/admin.[hash].js
├── features/auditlog.[hash].js
└── features/settings.[hash].js
```

---

## 3. React Query Caching Performance

### 3.1 Cache Configuration

```typescript
staleTime: 5 * 60 * 1000 // 5 minutes — data stays fresh
gcTime: 24 * 60 * 60 * 1000 // 24 hours — eviction window
```

**staleTime: 5 minutes** means:

- User visits `/tasks` → data fetches → cache stores result
- User navigates to `/chat` then back to `/tasks` within 5min → **no refetch** (instant render)
- After 5 minutes → old data shown immediately + silent background refetch

This dramatically reduces perceived load time for navigation between pages.

### 3.2 Stale-While-Revalidate Pattern

React Query's default behavior mirrors the HTTP `stale-while-revalidate` cache-control strategy:

1. Show cached data immediately (no loading state)
2. Fetch fresh data in background
3. Update UI silently when fresh data arrives

This prevents "flash of loading state" on return visits to the same page.

### 3.3 Cache Persistence (localStorage)

**Persisted key:** `WORKHUB_QUERY_CACHE_V2`

On return visits:

- Preferences and UI settings load from localStorage cache instantly
- No loading state for theme, language, preferences
- Perceived performance improvement for returning users

### 3.4 Selective Persistence Security

Only safe, non-sensitive data persisted:

```
Persisted:   ['preferences', ...], ['theme', ...], ['ui', ...]
NOT Persisted: ['tasks', ...], ['chat', ...], ['users', ...],
               ['notifications', ...], ['files', ...], ['audit', ...]
```

This security constraint means sensitive data always fetches fresh on each session — no performance optimization at the cost of data leakage.

---

## 4. Virtualization

**Library:** `@tanstack/react-virtual 3.13`

Applied to large lists to prevent DOM bloat:

- Only visible rows are rendered in the DOM
- Estimated row heights used for smooth scrolling
- Supports variable height rows

**Expected usage locations:**

- Chat message history (potentially thousands of messages per room)
- Large task lists
- Notification list

```typescript
const virtualizer = useVirtualizer({
  count: items.length,
  getScrollElement: () => parentRef.current,
  estimateSize: () => 64, // estimated row height in pixels
  overscan: 5,             // render 5 extra rows above/below viewport
});

return (
  <div ref={parentRef} style={{ height: '600px', overflow: 'auto' }}>
    <div style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}>
      {virtualizer.getVirtualItems().map(virtualItem => (
        <div
          key={virtualItem.key}
          style={{
            position: 'absolute',
            top: 0,
            transform: `translateY(${virtualItem.start}px)`,
          }}
        >
          <MessageRow message={items[virtualItem.index]} />
        </div>
      ))}
    </div>
  </div>
);
```

---

## 5. PWA Performance

**Plugin:** `vite-plugin-pwa`  
**Strategy:** `autoUpdate`  
**Caching:** Workbox

### 5.1 Asset Precaching

Workbox precaches all build output (JS chunks, CSS, images) on service worker install. On subsequent visits:

- Static assets served from cache → no network requests
- App loads instantly even on slow connections

### 5.2 Runtime Caching

Workbox can be configured for runtime caching of API responses. Current config uses `autoUpdate` strategy (automatic background updates).

### 5.3 Offline Capability

Precached assets enable the app shell to load offline. API calls would fail in offline mode, but the user can still view cached content.

### 5.4 Service Worker Registration

```typescript
// Only registered in production + secure context
if (import.meta.env.PROD && window.isSecureContext) {
  registerSW({ onNeedRefresh() { ... }, onOfflineReady() { ... } });
}
```

Not registered in development → no service worker interference during dev.

---

## 6. Identified Performance Bottlenecks

### 6.1 ⚠️ Dashboard Waterfall (High Impact)

**Source:** `src/modules/dashboard/pages/DashboardPage.tsx`

```typescript
// 6 parallel queries on every DashboardPage mount
const { data: stats } = useTaskStatistics()
const { data: overdue } = useOverdueTasks()
const { data: myTasks } = useMyTasks()
const { data: meetings } = useUpcomingMeetings()
const { data: notifs } = useNotifications()
const { data: unread } = useUnreadCount()
```

**Problem:** On first load or after cache expiry, all 6 requests fire simultaneously. On slow connections (3G, poor WiFi), this creates 6 concurrent TCP connections. Even with HTTP/2 multiplexing, total time is determined by the slowest response.

**Current mitigation:** React Query's `staleTime: 5min` reduces repeat occurrences. Parallel queries (not serial) prevent sequential waterfall.

**Recommended fix:**

- Extract `useDashboardData` hook to encapsulate all queries
- Use React Suspense boundaries per section (skeleton UI while loading)
- Consider a dedicated `/dashboard/summary` backend endpoint

### 6.2 ⚠️ DashboardPage — 9 Loading Checks (Low Impact)

```typescript
// 9 isPending/isLoading checks inlined in page render
if (statsIsPending || overdueIsPending || myTasksIsPending ||
    meetingsIsPending || notifsIsPending || unreadIsPending || ...) {
  return <Loading />;
}
```

**Problem:** Single loading gate shows spinner until ALL 6 queries complete. Users wait for the slowest query even if 5 have resolved.

**Fix:** Individual loading states per dashboard section with skeleton placeholders.

### 6.3 ⚠️ Apollo Client Bundle Cost (Medium Impact)

The `apollo-vendor` chunk loads for all users despite `useTasksGraphQL` being the only consumer.

**Estimated cost:** ~35-50KB gzipped (Apollo Client + GraphQL)

**Fix options:**

1. Expand GraphQL usage to justify the cost
2. Remove Apollo Client and convert `useTasksGraphQL` to REST

### 6.4 ⚠️ Fake Progress Bar (Low Impact UX)

**Source:** `src/shared/components/layout/AppLayout.tsx`

```typescript
// Fixed delays — not tied to actual load timing
setTimeout(() => setProgress(20), 90)
setTimeout(() => setProgress(70), 260)
setTimeout(() => setProgress(0), 420)
```

**Problem:** Progress bar may show "complete" before actual page data loads, or remain visible after data loads. Creates a misleading UX signal.

**Fix:** Use React Router's navigation pending state or connect to React Query's `isFetching` state.

### 6.5 ChatHub Singleton Memory Concern (Medium Impact)

`chatHub` is a module-level singleton. If a user logs out and a new user logs in:

- Old user's WebSocket connection not explicitly destroyed
- `joinedRooms` Set from old session may persist

**Fix:** Add `chatHub.destroy()` to logout flow, resetting connection and joinedRooms.

---

## 7. Idle-time Preloading

```typescript
// main.tsx
requestIdleCallback(() => preloadCommonRoutes(), { timeout: 2000 })
```

`preloadCommonRoutes()` pre-fetches lazy chunks for commonly visited pages while the browser is idle. This means:

- DashboardPage loads → browser is idle → TasksPage, ChatPage chunks downloaded
- User navigates to /tasks → chunk already cached → instant render

**Timeout: 2000ms** — Ensures preloading starts within 2 seconds even if browser never reports "idle".

---

## 8. i18n Lazy Loading Performance

Namespace-based lazy loading prevents translation files from bloating the initial bundle:

```typescript
// Each module loads its own translations
const { t } = useTranslation('tasks')
// loads: /locales/en/tasks.json only when tasks namespace is first used
```

This distributes i18n data loading across feature chunks.

---

## 9. Performance Monitoring

**Source:** [`src/core/utils/performance.ts`]

```typescript
PerformanceMonitor.init() // Called before React renders
// Uses PerformanceObserver for:
// - LCP (Largest Contentful Paint)
// - FID/INP (First Input Delay / Interaction to Next Paint)
// - CLS (Cumulative Layout Shift)
// - TTFB (Time to First Byte)
```

Web Vitals are measured and (likely) reported to a monitoring service. This enables tracking performance regressions across deploys.

---

## 10. Performance Recommendations

| Priority | Recommendation                            | Effort  | Impact                                   |
| -------- | ----------------------------------------- | ------- | ---------------------------------------- |
| High     | Dashboard suspense per section            | Medium  | High — eliminates total-loading gate     |
| High     | `useDashboardData` hook extraction        | Low     | Medium — better maintainability          |
| Medium   | Evaluate/remove Apollo Client             | Low-Med | Medium — bundle size reduction           |
| Medium   | ChatHub destroy on logout                 | Low     | Medium — prevents memory/connection leak |
| Low      | Route-aware progress bar                  | Medium  | Low — UX polish                          |
| Low      | Consider `/dashboard/summary` BE endpoint | Medium  | High — reduces 6 requests to 1           |
