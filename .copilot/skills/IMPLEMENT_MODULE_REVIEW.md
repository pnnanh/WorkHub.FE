# IMPLEMENT_MODULE_REVIEW Skill

Implement a new feature module and review it against WorkHub architecture standards and project conventions.

**Audience:** Frontend developers using Copilot to build feature modules  
**Scope:** WorkHub frontend (workspace-specific)  
**Workflow Type:** Full multi-step with decision points

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Pre-Implementation Analysis](#pre-implementation-analysis)
3. [Module Structure Setup](#module-structure-setup)
4. [Feature Implementation](#feature-implementation)
5. [Integration Checklist](#integration-checklist)
6. [Code Review & Quality Gates](#code-review--quality-gates)
7. [Common Decision Points](#common-decision-points)
8. [Rollback Guidance](#rollback-guidance)

---

## Overview

This skill guides you through a two-phase workflow:

**Phase 1: Plan & Structure** → Analyze requirements, create folder structure, define types  
**Phase 2: Implement & Review** → Build pages, components, hooks, API; validate against guidelines

The skill enforces:

- ✅ Feature isolation and clean boundaries
- ✅ Correct dependency direction (pages → hooks → API)
- ✅ Proper state management ownership
- ✅ React Query key structure and conventions
- ✅ TypeScript strict mode compliance
- ✅ i18n namespacing and translations
- ✅ Error handling with backend error codes

---

## Pre-Implementation Analysis

### Step 1: Define Feature Scope

Before writing code, clarify the feature:

- **What problem does this feature solve?**
- **What user workflows will it enable?**
- **What data model is needed?** (Refer to [API_REFERENCE.md](../docs/backend-reference/API_REFERENCE.md), [GRAPHQL.md](../docs/backend-reference/GRAPHQL.md))
- **Will this feature integrate with existing modules?** (Check [docs/modules/](../docs/modules/))
- **Does this require real-time updates?** (SignalR via existing patterns or REST polling)

### Step 2: Identify Module Boundaries

Determine:

- **New module or extend existing?** Check [PROJECT_STRUCTURE.md](../docs/PROJECT_STRUCTURE.md)
- **Which modules will this depend on?** (auth, notifications, chat, etc.)
- **Does this introduce cross-cutting concerns?** (Move to `src/core/` if yes)
- **Shared components needed?** (Move to `src/shared/` if reusable across 2+ modules)

### Step 3: Verify Backend Contract

Before implementing:

- ✅ Review endpoint paths, HTTP methods, request/response schemas
- ✅ Check error response formats and codes (see [ERROR_CODE_CONTRACT.md](../docs/ERROR_CODE_CONTRACT.md) in repo memory)
- ✅ Identify pagination, filtering, sorting strategy
- ✅ Confirm authentication/authorization requirements
- ✅ Note any rate limits or async operations

---

## Module Structure Setup

### Step 4: Create Folder Structure

Follow the pattern in `src/modules/<feature>/`:

```text
src/modules/<feature>/
├── pages/                 # Route-level orchestrators
│   ├── <FeaturePage>.tsx
│   └── __tests__/
├── components/            # Feature-specific UI
│   ├── <Component>.tsx
│   └── __tests__/
├── hooks/                 # Business logic
│   ├── use<Feature><Concern>.ts
│   └── __tests__/
├── api/                   # Data access (REST/GraphQL)
│   ├── queries.ts         # React Query selectors
│   ├── mutations.ts       # React Query mutations
│   ├── hooks.ts           # Custom hooks wrapping React Query
│   ├── types.ts           # API response/request types
│   └── __tests__/
├── validators/            # Form validation schemas
│   ├── <formName>.validator.ts (using zod + react-hook-form)
│   └── __tests__/
├── types/                 # Domain types
│   └── index.ts
├── constants/             # Feature-specific constants
│   └── index.ts
├── store/                 # Zustand store (if app-wide state needed)
│   └── index.ts
└── index.ts               # Public API exports
```

**Key Rule:** `src/modules/<feature>/index.ts` exports only the public API. Other modules must not import internal paths.

### Step 5: Define Domain Types

Create `src/modules/<feature>/types/index.ts`:

```typescript
// Domain models (what the feature works with)
export interface Task {
  id: string
  title: string
  description?: string
  status: TaskStatus
  assigneeId?: string
  dueDate?: Date
}

export enum TaskStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
}

// Feature-specific request/response envelopes if needed
export interface TaskFilters {
  status?: TaskStatus
  assigneeId?: string
  dateRange?: { from: Date; to: Date }
}
```

---

## Feature Implementation

### Step 6: Define API Layer

Create `src/modules/<feature>/api/types.ts` (API response DTOs):

```typescript
// Aligned with backend response shapes
export interface TaskDTO {
  id: string
  title: string
  description: string | null
  status: string // DRAFT | ACTIVE | COMPLETED
  assigneeId: string | null
  dueDate: string | null // ISO 8601
  createdAt: string
  updatedAt: string
}
```

Create `src/modules/<feature>/api/queries.ts` (React Query queries):

```typescript
export const taskQueries = {
  all: () => ['tasks'] as const,
  lists: () => [...taskQueries.all(), 'list'] as const,
  list: (filters: TaskFilters) => [...taskQueries.lists(), { filters }] as const,
  details: () => [...taskQueries.all(), 'detail'] as const,
  detail: (id: string) => [...taskQueries.details(), id] as const,
}
```

**React Query Key Rule:** Keys must be stable and structured as `['feature', 'resource', id?]` or `['feature', 'resource', params]`.

Create `src/modules/<feature>/api/hooks.ts` (Custom hooks):

```typescript
import { useQuery, useMutation } from '@tanstack/react-query'
import { taskQueries } from './queries'

export const useTasks = (filters: TaskFilters) => {
  return useQuery({
    queryKey: taskQueries.list(filters),
    queryFn: () => fetchTasks(filters),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

export const useCreateTask = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskQueries.lists() })
    },
  })
}
```

**Error Handling:** Wrap API calls with error boundary. Catch `errorCode` from backend and map to user-friendly messages using i18n.

### Step 7: Create Validators

Create `src/modules/<feature>/validators/createTask.validator.ts`:

```typescript
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

export const createTaskSchema = z.object({
  title: z.string().min(1, 'tasks.validation.titleRequired'),
  description: z.string().optional(),
  dueDate: z.coerce.date().optional(),
  assigneeId: z.string().optional(),
})

export type CreateTaskInput = z.infer<typeof createTaskSchema>

export const useCreateTaskForm = (onSuccess?: () => void) => {
  return useForm<CreateTaskInput>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: { title: '', description: '' },
  })
}
```

**i18n Rule:** Use message keys like `'tasks.validation.titleRequired'` and resolve them in components.

### Step 8: Build Components

Create feature-specific, reusable components in `src/modules/<feature>/components/`:

```typescript
// TaskCard.tsx - Presentational component
interface TaskCardProps {
  task: Task;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit, onDelete }) => {
  return (
    <div className="card">
      <h3>{task.title}</h3>
      {/* Render, no data fetching */}
    </div>
  );
};
```

**Dependency Rule:**

- ✅ Components import from `src/shared/` and own module
- ❌ Components do NOT import other feature modules directly
- ✅ If cross-feature UI needed, use `src/core/` integration points

### Step 9: Implement Pages

Create page components in `src/modules/<feature>/pages/`:

```typescript
import { useParams } from 'react-router-dom';
import { useTasks } from '../api/hooks';
import { TaskCard } from '../components/TaskCard';
import { useTranslation } from 'react-i18next';

export const TasksPage: React.FC = () => {
  const { t } = useTranslation(['tasks', 'common']);
  const [filters, setFilters] = useState<TaskFilters>({});
  const { data: tasks, isLoading, error } = useTasks(filters);

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorBoundary error={error} />;

  return (
    <div>
      <h1>{t('tasks.page.title')}</h1>
      {tasks?.map(task => (
        <TaskCard key={task.id} task={task} />
      ))}
    </div>
  );
};
```

**Page Rule:** Pages are orchestrators. Extract dense logic into hooks.

### Step 10: Add Hooks for Business Logic

Create custom hooks in `src/modules/<feature>/hooks/`:

```typescript
export const useTaskFiltering = () => {
  const [filters, setFilters] = useState<TaskFilters>({})

  const toggleStatus = (status: TaskStatus) => {
    setFilters((prev) => ({
      ...prev,
      status: prev.status === status ? undefined : status,
    }))
  }

  return { filters, toggleStatus }
}
```

---

## Integration Checklist

### Step 11: Register Routes

Update `src/config/routes.config.ts`:

```typescript
export const ROUTES = {
  // ...
  TASKS: '/tasks',
  TASK_DETAIL: '/tasks/:id',
}
```

Update `src/router/index.tsx` to add routes:

```typescript
{
  path: ROUTES.TASKS,
  element: <TasksPage />,
  loader: taskPageLoader, // Optional: preload data
}
```

### Step 12: Update i18n Namespaces

Add translation files:

- `public/locales/en/tasks.json`
- `public/locales/vi/tasks.json`

```json
{
  "page": {
    "title": "Tasks",
    "noResults": "No tasks found"
  },
  "validation": {
    "titleRequired": "Title is required"
  },
  "actions": {
    "create": "Create Task",
    "edit": "Edit",
    "delete": "Delete"
  }
}
```

**i18n Rule:** No hardcoded user-facing strings.

### Step 13: Export Public API

Update `src/modules/<feature>/index.ts`:

```typescript
// Export only what other modules need
export { TasksPage } from './pages/TasksPage'
export { TaskCard } from './components/TaskCard'
export { useTasks, useCreateTask } from './api/hooks'
export type { Task, TaskStatus } from './types'

// Do NOT export internal utilities, validators, or store state
```

### Step 14: Add to Core Integrations (if needed)

If this feature introduces app-wide concerns:

- **Notifications:** Register in `src/core/notifications/` handlers
- **Error handling:** Add error mappers to `src/core/utils/errorHandler.ts`
- **Auth checks:** Verify permissions via `src/core/auth/` guards

---

## Code Review & Quality Gates

### Step 15: Run Linter & Type Checker

```bash
npm run lint
npm run build  # TypeScript check
```

**Fix issues before review.** No `eslint-disable` comments without justification.

### Step 16: Architecture Review Checklist

#### ✅ Folder Structure

- [ ] Module follows `src/modules/<feature>/` pattern
- [ ] No files in root of module
- [ ] `pages/`, `components/`, `hooks/`, `api/` folders used correctly
- [ ] `__tests__/` colocated with source

#### ✅ Dependency Direction

- [ ] Pages import from hooks and components
- [ ] Components import from shared and own module only
- [ ] Hooks import from API and other hooks
- [ ] No circular dependencies (use `eslint-plugin-import` checks)
- [ ] No cross-feature imports of internal files

#### ✅ State Management

- [ ] Server state (lists, items) → React Query
- [ ] App-wide client state → Zustand (with justification)
- [ ] Cross-cutting provider state → Context
- [ ] Local UI state → Component `useState`
- [ ] No Redux, MobX, or other global stores

#### ✅ API & Data Access

- [ ] React Query keys follow `['feature', 'resource', id?]` pattern
- [ ] All API responses typed with DTOs
- [ ] Domain types separate from API types
- [ ] Error handling wraps `errorCode` from backend
- [ ] Loading, error, success states handled in components

#### ✅ Forms & Validation

- [ ] Forms use `react-hook-form` + `zod` validators
- [ ] Validators colocated in `src/modules/<feature>/validators/`
- [ ] Validation error messages use i18n keys
- [ ] No hardcoded error strings

#### ✅ i18n & Translations

- [ ] All user-facing strings in `public/locales/en/` and `public/locales/vi/`
- [ ] Namespace matches feature name (e.g., `tasks.json`)
- [ ] Components use `useTranslation(['tasks', 'common'])`
- [ ] Keys follow `'namespace.section.key'` pattern

#### ✅ TypeScript Strictness

- [ ] No `any` types (strict mode enabled)
- [ ] All function parameters and returns typed
- [ ] Union types and discriminated unions used for variants
- [ ] Optional properties marked with `?`

#### ✅ Testing

- [ ] Pages tested with integration tests (mocked API)
- [ ] Components tested with React Testing Library
- [ ] Hooks tested with `@testing-library/react` hooks testing
- [ ] Tests colocated in `__tests__/` folders
- [ ] Coverage ≥ 70% for new code

#### ✅ Public API Exports

- [ ] `src/modules/<feature>/index.ts` exports components, pages, public hooks
- [ ] Internal files (validators, types) NOT exported
- [ ] Store state NOT exposed (only via hooks)

---

## Common Decision Points

### "Should this be a new module or extend an existing one?"

**New module if:**

- Feature has independent workflows
- Separate team responsibility
- Different data model
- Minimal dependency on other modules

**Extend existing if:**

- Feature is a sub-feature (e.g., "Task Templates" extends Tasks)
- Shares 80%+ domain model
- Would create circular dependency

### "Where does this state live?"

| State                                | Location      | Tool              |
| ------------------------------------ | ------------- | ----------------- |
| Lists, single items, async data      | Server state  | React Query       |
| Global theme, auth, user preferences | App-wide      | Zustand + Context |
| Open/closed modals, expanded panels  | Local UI      | `useState`        |
| Real-time notifications, messages    | Cross-cutting | Context provider  |

### "Should I use GraphQL or REST?"

Check backend API docs:

- **REST:** Standard CRUD operations, simple pagination
- **GraphQL:** Complex nested queries, batch operations, real-time subscriptions

Existing patterns in codebase determine choice.

### "Can module A import from module B?"

**Rule:** Dependency graph must be acyclic.

```plaintext
✅ Allowed:     A → B → core
❌ Disallowed:  A ↔ B (circular)
❌ Disallowed:  A → B.internals (use B's public API)
```

---

## Rollback Guidance

If implementation doesn't meet guidelines, undo in this order:

1. **Delete new files** (if few and isolated)

   ```bash
   git rm src/modules/<feature>
   ```

2. **Revert folder structure changes** (if adding to existing module)

   ```bash
   git checkout src/modules/<existing>/
   ```

3. **Remove route registrations**
   - Undo `src/config/routes.config.ts`
   - Undo `src/router/index.tsx`

4. **Remove i18n files**

   ```bash
   git rm public/locales/*/tasks.json
   ```

5. **Restore clean state**

   ```bash
   npm run clean:install
   npm run build
   ```

---

## Example Prompts to Use This Skill

- **"I'm implementing a Reports feature. Walk me through the architecture and folder structure using the IMPLEMENT_MODULE_REVIEW skill."**
- **"Create the module structure for a new Events module, then review the API layer against WorkHub conventions."**
- **"Review the Tasks module implementation against the full checklist in IMPLEMENT_MODULE_REVIEW."**
- **"How do I properly isolate a new Settings feature module? Use the IMPLEMENT_MODULE_REVIEW skill."**

---

## See Also

- [GUIDELINES.md](../docs/GUIDELINES.md) — Architecture principles
- [ARCHITECTURE.md](../docs/ARCHITECTURE.md) — Layered architecture diagram
- [PROJECT_STRUCTURE.md](../docs/PROJECT_STRUCTURE.md) — Folder layout
- [docs/modules/](../docs/modules/) — Individual feature documentation
- [API_REFERENCE.md](../docs/backend-reference/API_REFERENCE.md) — Backend contract
- [ERROR_CODE_CONTRACT.md](../../memories/repo/ERROR_CODE_CONTRACT.md) — Error handling strategy
