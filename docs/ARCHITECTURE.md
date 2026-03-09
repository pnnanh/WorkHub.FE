# 🏗️ WorkHub Frontend Architecture

Complete architectural documentation for WorkHub Frontend application.

**Last Updated:** March 2026

---

## 📋 Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Folder Structure](#folder-structure)
3. [Module Architecture](#module-architecture)
4. [State Management](#state-management)
5. [Routing Strategy](#routing-strategy)
6. [Design Patterns](#design-patterns)
7. [Data Flow](#data-flow)

---

## 📐 Architecture Overview

WorkHub frontend follows a **modular, layered architecture** with clear separation of concerns:

```
┌───────────────────────────────────────────────────────────────┐
│                        Presentation Layer                      │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌───────────┐ │
│  │   Pages    │ │ Components │ │   Forms    │ │  Layouts  │ │
│  └────────────┘ └────────────┘ └────────────┘ └───────────┘ │
└──────────────────────────┬────────────────────────────────────┘
                           │
┌──────────────────────────┴────────────────────────────────────┐
│                      Business Logic Layer                      │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌───────────┐ │
│  │   Hooks    │ │  Services  │ │   Store    │ │  Context  │ │
│  └────────────┘ └────────────┘ └────────────┘ └───────────┘ │
└──────────────────────────┬────────────────────────────────────┘
                           │
┌──────────────────────────┴────────────────────────────────────┐
│                      Data Access Layer                         │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌───────────┐ │
│  │    REST    │ │  GraphQL   │ │  SignalR   │ │   Cache   │ │
│  │   (Axios)  │ │  (Apollo)  │ │            │ │  (Query)  │ │
│  └────────────┘ └────────────┘ └────────────┘ └───────────┘ │
└──────────────────────────┬────────────────────────────────────┘
                           │
                           ▼
              ┌─────────────────────────┐
              │    Backend API          │
              │  • REST API             │
              │  • GraphQL API          │
              │  • SignalR Hubs         │
              └─────────────────────────┘
```

### Core Principles

**1. Modularity**
- Features organized into self-contained modules
- Clear boundaries between modules
- Minimal cross-module dependencies

**2. Separation of Concerns**
- **Presentation:** Components render UI
- **Logic:** Hooks contain business logic
- **Data:** API layer handles data fetching

**3. Type Safety**
- TypeScript strict mode enabled
- All data structures typed
- No `any` types in production code

**4. Performance**
- Code splitting with lazy loading
- Optimized bundle sizes
- Efficient re-renders with React Query

**5. Maintainability**
- Consistent patterns across codebase
- Clear folder structure
- Comprehensive documentation

---

## 📂 Folder Structure

### Top-Level Structure

```
WorkHub.FE/
├── src/                    # Source code
│   ├── modules/           # Feature modules (11 modules)
│   ├── core/              # Core infrastructure
│   ├── shared/            # Shared components & utilities
│   ├── router/            # Routing configuration
│   ├── store/             # Global state (Zustand)
│   ├── styles/            # Global styles
│   ├── config/            # Configuration files
│   ├── assets/            # Static assets
│   ├── App.tsx           # Root component
│   └── main.tsx          # Entry point
├── public/                # Static public assets
│   └── locales/          # i18n translations
├── docs/                  # Documentation
├── scripts/               # Build/utility scripts
└── [config files]        # Various config files
```

### Core Directory (`src/core/`)

Contains cross-cutting infrastructure:

```
src/core/
├── api/                   # API clients
│   ├── api-client.ts     # Base Axios instance
│   ├── axios.config.ts   # Axios configuration & interceptors
│   ├── graphql.config.ts # Apollo Client setup
│   └── signalr-connection.ts # SignalR connection
├── auth/                  # Authentication
│   ├── AuthContext.tsx   # Auth context provider
│   ├── AuthProvider.tsx  # Auth state management
│   ├── ProtectedRoute.tsx # Route guard
│   └── useAuth.ts        # Auth hook
├── hooks/                 # Global custom hooks
│   ├── useApi.ts         # Generic API hook
│   ├── useDebounce.ts    # Debounce hook
│   ├── useLocalStorage.ts # Local storage hook
│   └── ...
├── types/                 # Global TypeScript types
│   ├── api.types.ts      # API-related types
│   ├── common.types.ts   # Common types
│   └── ...
├── utils/                 # Utility functions
│   ├── error.utils.ts    # Error handling
│   ├── date.utils.ts     # Date formatting
│   ├── string.utils.ts   # String utilities
│   └── ...
└── accessibility/         # Accessibility features
```

### Shared Directory (`src/shared/`)

Reusable components and constants:

```
src/shared/
├── components/            # Reusable UI components
│   ├── Button/           # Button component
│   ├── Input/            # Input component
│   ├── Modal/            # Modal component
│   ├── Table/            # Table component
│   └── ...
└── constants/            # Shared constants
    ├── common.constants.ts
    └── ...
```

### Modules Directory (`src/modules/`)

Feature modules (11 total):

```
src/modules/
├── auth/                 # Authentication & authorization
├── users/                # User management
├── organizations/        # Organization management
├── teams/                # Team collaboration
├── tasks/                # Task management
├── calendar/             # Calendar & events
├── meetings/             # Meeting management
├── chat/                 # Real-time messaging
├── notifications/        # Notification system
├── files-storage/        # File management
├── auditlog/             # Audit logging
├── dashboard/            # Main dashboard
├── settings/             # Settings
└── admin/                # Admin functionality
```

### Configuration Directory (`src/config/`)

```
src/config/
├── api.config.ts         # API endpoints & configuration
├── app.config.ts         # App-level settings
├── i18n.config.ts        # Internationalization setup
└── routes.config.ts      # Route path constants
```

---

## 🎯 Module Architecture

Each feature module follows a **consistent structure** for predictability:

### Standard Module Structure

```
src/modules/[module-name]/
├── api/                          # API layer
│   ├── [module].api.ts          # REST API functions
│   └── [module].graphql.ts      # GraphQL queries/mutations (optional)
├── components/                   # Module-specific components
│   ├── ComponentA.tsx
│   ├── ComponentB.tsx
│   └── ...
├── hooks/                        # Module-specific hooks
│   ├── use[Module].ts           # Query hooks
│   ├── use[Module]Mutations.ts  # Mutation hooks
│   └── ...
├── pages/                        # Route pages
│   ├── [Module]Page.tsx         # List/main page
│   ├── [Module]DetailPage.tsx   # Detail page
│   └── ...
├── types/                        # TypeScript types
│   └── [module].types.ts
├── validators/                   # Zod validation schemas
│   └── [module].validators.ts
├── signalr/                      # SignalR hubs (if real-time)
│   └── [module].hub.ts
└── index.ts                      # Module exports (optional)
```

### Module Responsibilities

**1. API Layer (`api/`)**
- REST API calls using Axios
- GraphQL queries/mutations using Apollo
- Type-safe API functions
- Error handling at API level

Example:
```typescript
// modules/tasks/api/tasks.api.ts
export const getTasks = (params?: GetTasksParams) => 
  api.get<PaginatedResponse<Task>>('/api/v1/tasks', { params });

export const getTask = (id: string) => 
  api.get<ApiResponse<Task>>(`/api/v1/tasks/${id}`);

export const createTask = (data: CreateTaskRequest) => 
  api.post<ApiResponse<Task>>('/api/v1/tasks', data);
```

**2. Hooks Layer (`hooks/`)**
- React Query hooks for queries and mutations
- Business logic encapsulation
- Cache management
- Optimistic updates

Example:
```typescript
// modules/tasks/hooks/useTasks.ts
export const useTasks = (params?: GetTasksParams) => {
  return useQuery({
    queryKey: ['tasks', params],
    queryFn: () => getTasks(params),
  });
};

// modules/tasks/hooks/useTaskMutations.ts
export const useTaskMutations = () => {
  const queryClient = useQueryClient();
  
  const createTask = useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
  
  return { createTask };
};
```

**3. Components Layer (`components/`)**
- Presentational components
- Module-specific UI logic
- Composed from shared components
- Minimal business logic

**4. Pages Layer (`pages/`)**
- Route components
- Layout composition
- Data fetching orchestration
- Container components

**5. Types Layer (`types/`)**
- TypeScript interfaces and types
- DTOs (Data Transfer Objects)
- Props interfaces
- Domain models

**6. Validators Layer (`validators/`)**
- Zod schemas for form validation
- API payload validation
- Type inference from schemas

Example:
```typescript
// modules/tasks/validators/task.validators.ts
export const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']),
  dueDate: z.date().optional(),
});

export type CreateTaskFormData = z.infer<typeof createTaskSchema>;
```

### Module Integration Pattern

**Data Flow:**
```
Page Component
    ↓ (uses hook)
Custom Hook (React Query)
    ↓ (calls API function)
API Function
    ↓ (makes HTTP request)
Axios Instance
    ↓ (sends to)
Backend API
```

**Example Integration:**
```typescript
// 1. API Function
export const getTask = (id: string) => 
  api.get(`/tasks/${id}`);

// 2. Custom Hook
export const useTask = (id: string) => 
  useQuery({
    queryKey: ['task', id],
    queryFn: () => getTask(id),
  });

// 3. Page Component
function TaskDetailPage() {
  const { id } = useParams();
  const { data: task, isLoading } = useTask(id);
  
  if (isLoading) return <Skeleton />;
  return <TaskDetail task={task} />;
}
```

---

## 🔄 State Management

WorkHub uses a **hybrid state management** approach:

### 1. Server State (React Query)

**Used for:** Data from backend API

**Benefits:**
- Automatic caching
- Background refetching
- Request deduplication
- Optimistic updates
- Pagination support

**Patterns:**
```typescript
// Query
const { data, isLoading, error } = useQuery({
  queryKey: ['tasks', params],
  queryFn: () => fetchTasks(params),
  staleTime: 5 * 60 * 1000, // 5 minutes
});

// Mutation
const mutation = useMutation({
  mutationFn: createTask,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
  },
});
```

### 2. Client State (Zustand)

**Used for:** UI state, user preferences, global app state

**Stores:**
```typescript
// src/store/authStore.ts
interface AuthState {
  user: User | null;
  token: string | null;
  setUser: (user: User) => void;
  setToken: (token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  setUser: (user) => set({ user }),
  setToken: (token) => set({ token }),
  logout: () => set({ user: null, token: null }),
}));
```

**Available Stores:**
- `authStore.ts` - Authentication state
- `uiStore.ts` - UI preferences (theme, sidebar)
- `userStore.ts` - Current user data

### 3. Context API

**Used for:** Cross-cutting concerns that need to wrap app

**Contexts:**
- `AuthContext` - Authentication provider
- `AccessibilityProvider` - Accessibility features

---

## 🗺️ Routing Strategy

### Route Organization

Routes defined in `src/router/index.tsx`:

```typescript
const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      // Public routes
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      
      // Private routes
      {
        element: <PrivateRoute />,
        children: [
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/tasks', element: <TasksPage /> },
          { path: '/tasks/:id', element: <TaskDetailPage /> },
          // ... more routes
        ],
      },
      
      // Admin routes
      {
        element: <PrivateRoute requiredRole="Admin" />,
        children: [
          { path: '/admin', element: <AdminPage /> },
          // ... admin routes
        ],
      },
    ],
  },
]);
```

### Route Constants

Centralized in `src/config/routes.config.ts`:

```typescript
export const ROUTES = {
  // Public
  LOGIN: '/login',
  REGISTER: '/register',
  
  // Private
  DASHBOARD: '/dashboard',
  TASKS: '/tasks',
  TASK_DETAIL: (id: string) => `/tasks/${id}`,
  
  // ... more routes
} as const;
```

### Route Guards

**PrivateRoute Component:**
```typescript
function PrivateRoute({ requiredRole }: Props) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} />;
  }
  
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/dashboard" />;
  }
  
  return <Outlet />;
}
```

### Code Splitting

Lazy load routes for better performance:

```typescript
const TasksPage = lazy(() => import('./modules/tasks/pages/TasksPage'));

// In router
{
  path: '/tasks',
  element: (
    <Suspense fallback={<PageLoader />}>
      <TasksPage />
    </Suspense>
  ),
}
```

---

## 🎨 Design Patterns

### 1. Container/Presenter Pattern

**Container Component** (Smart):
- Fetches data
- Handles business logic
- Manages state

**Presenter Component** (Dumb):
- Receives data via props
- Renders UI
- Emits events

Example:
```typescript
// Container
function TaskListContainer() {
  const { data: tasks, isLoading } = useTasks();
  const { deleteTask } = useTaskMutations();
  
  return (
    <TaskListPresenter 
      tasks={tasks}
      isLoading={isLoading}
      onDelete={deleteTask}
    />
  );
}

// Presenter
function TaskListPresenter({ tasks, isLoading, onDelete }: Props) {
  if (isLoading) return <Skeleton />;
  
  return (
    <div>
      {tasks.map(task => (
        <TaskCard key={task.id} task={task} onDelete={onDelete} />
      ))}
    </div>
  );
}
```

### 2. Custom Hooks Pattern

Extract reusable logic into hooks:

```typescript
// useLocalStorage hook
function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : initialValue;
  });
  
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  
  return [value, setValue] as const;
}

// Usage
function UserPreferences() {
  const [theme, setTheme] = useLocalStorage('theme', 'light');
  // ...
}
```

### 3. Composition Pattern

Build complex components from simple ones:

```typescript
function TaskCard({ task }: Props) {
  return (
    <Card>
      <CardHeader>
        <TaskTitle title={task.title} />
        <TaskPriority priority={task.priority} />
      </CardHeader>
      <CardBody>
        <TaskDescription description={task.description} />
        <TaskMeta assignee={task.assignee} dueDate={task.dueDate} />
      </CardBody>
      <CardFooter>
        <TaskActions task={task} />
      </CardFooter>
    </Card>
  );
}
```

### 4. Render Props Pattern

For flexible component composition:

```typescript
function DataFetcher<T>({ 
  url, 
  children 
}: { 
  url: string; 
  children: (data: T, loading: boolean) => ReactNode 
}) {
  const { data, isLoading } = useQuery({
    queryKey: [url],
    queryFn: () => fetch(url).then(r => r.json()),
  });
  
  return <>{children(data, isLoading)}</>;
}

// Usage
<DataFetcher url="/api/tasks">
  {(tasks, loading) => loading ? <Spinner /> : <TaskList tasks={tasks} />}
</DataFetcher>
```

---

## 📊 Data Flow

### Request Flow

```
User Action (Click)
    ↓
Event Handler
    ↓
Mutation Hook
    ↓
API Function
    ↓
Axios Interceptor (add auth token)
    ↓
HTTP Request → Backend
    ↓
Response
    ↓
Axios Interceptor (handle errors)
    ↓
React Query (update cache)
    ↓
Component Re-render
    ↓
UI Update
```

### Cache Invalidation Flow

```
Mutation Success
    ↓
onSuccess Callback
    ↓
queryClient.invalidateQueries()
    ↓
React Query refetches stale queries
    ↓
Components using those queries re-render
```

### Real-time Flow (SignalR)

```
SignalR Connection Established
    ↓
Backend sends event
    ↓
SignalR Hub receives event
    ↓
Event handler invokes callback
    ↓
Update cache / trigger re-fetch
    ↓
Components re-render with new data
```

---

## 🔐 Security Architecture

### Authentication Flow

```
1. User submits credentials
2. POST /api/auth/login
3. Backend validates and returns JWT token
4. Store token in AuthContext + localStorage
5. Add token to Axios headers via interceptor
6. All API requests include Authorization header
7. Token refresh on 401 response
```

### Authorization

**Role-based access control (RBAC):**
- User roles: Admin, Member, Guest
- Role checks in route guards
- Backend enforces final authorization

---

## 📈 Performance Optimizations

**1. Code Splitting**
- Lazy load routes
- Lazy load heavy components

**2. Memoization**
- `useMemo` for expensive calculations
- `useCallback` for stable function references
- `React.memo` for pure components

**3. React Query Optimizations**
- Stale time configuration
- Cache time tuning
- Request deduplication

**4. Bundle Optimization**
- Tree shaking with ESM
- Dynamic imports
- Vendor chunk splitting

---

## 🧪 Testing Strategy

**Unit Tests:** Individual functions and hooks  
**Component Tests:** Isolated component behavior  
**Integration Tests:** Feature workflows  
**E2E Tests:** Full user journeys (optional)

**Tools:** Vitest + React Testing Library

---

## 📚 Further Reading

- [Development Guide](DEVELOPMENT_GUIDE.md) - Development workflow
- [Component Library](COMPONENT_LIBRARY.md) - Reusable components
- [Module Documentation](modules/) - Feature modules
- [Backend Reference](backend-reference/) - Backend API docs
