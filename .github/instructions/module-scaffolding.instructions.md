---
description: "Use when creating a new feature module, adding files to an existing module, or deciding where code belongs within a module. Covers directory structure, public API exports, naming, and dependency rules."
applyTo: "src/**/*.ts, src/**/*.tsx"
---

# Feature Module Scaffolding

## Standard Module Structure

Every feature module lives at `src/modules/<feature>/` and follows this layout:

```
src/modules/<feature>/
├── api/
│   ├── <feature>.api.ts        # API functions (verb + resource)
│   ├── queryKeys.ts            # React Query key factory
│   └── index.ts                # Barrel export
│
├── components/
│   ├── <Feature>Form.tsx       # Form component
│   ├── <Feature>Card.tsx       # List item
│   ├── <Feature>List.tsx       # Container
│   └── __tests__/
│
> The listed components are common examples, not an exhaustive list. Additional components (e.g. `<Feature>Modal.tsx`, `<Feature>EmptyState.tsx`, `<Feature>Drawer.tsx`) follow the same `<Feature><Role>` naming convention and live in `components/`.
│
├── hooks/
│   ├── use<Feature>s.ts        # Query hooks (list / single)
│   ├── use<Feature>Mutations.ts # Mutation hooks
│   ├── use<Feature>PageState.ts # Page-level orchestration state
│   ├── index.ts                # Barrel export
│   └── __tests__/
│
├── pages/
│   ├── <Feature>sPage.tsx      # List / main page
│   ├── <Feature>DetailPage.tsx # Detail page
│   └── __tests__/
│
├── types/
│   ├── <feature>.types.ts      # Interfaces, enums
│   └── index.ts
│
├── validators/
│   ├── <feature>.validators.ts # Zod schemas
│   ├── index.ts
│   └── __tests__/
│
├── constants.ts                # Feature-level constants
└── index.ts                    # Public module API
```

Test files are named `<SourceFile>.test.ts(x)` and co-located under `__tests__/` within the same subdirectory as the file under test. Use Vitest and React Testing Library for component tests.

Optional subdirectories (add only when needed):

```
├── store/
│   └── <feature>Store.ts       # Zustand store (rarely needed)
├── signalr/
│   └── <feature>.signalr.ts    # Real-time connection
└── utils/
    └── <feature>.utils.ts      # Feature-specific utilities
```

## Public Module API (`index.ts`)

Only export what consumers outside the module need. Do NOT export internal API functions, internal-only components, or validators.

```typescript
// src/modules/tasks/index.ts

// Pages (referenced in routes)
export { default as TasksPage } from './pages/TasksPage';
export { default as TaskDetailPage } from './pages/TaskDetailPage';
export { default as MyTasksPage } from './pages/MyTasksPage';

// Hooks (public API for cross-feature use)
export { useTasks, useMyTasks, useTaskStatistics } from './hooks';
export { useCreateTask, useUpdateTask, useDeleteTask } from './hooks';

// Types (shared with other modules / core)
export type { Task, TaskDetails, TaskStatus, TaskPriority } from './types';
```

## Naming Conventions

| Artifact | Convention | Example |
|----------|-----------|---------|
| Pages | `<Feature>Page` | `TasksPage`, `TaskDetailPage` |
| Components | `<Feature><Role>` | `TaskForm`, `TaskCard`, `TasksFiltersBar` |
| Query hooks | `use<Feature>` / `use<Feature>s` | `useTask`, `useTasks`, `useMyTasks` |
| Mutation hooks | `use<Verb><Feature>` | `useCreateTask`, `useUpdateTask` |
| API functions | `verb + resource` | `createTask`, `listTasks`, `deleteTask` |
| Query key factory | `<feature>Keys` | `taskKeys` |
| Types | `<Feature>`, `<Feature>Details` | `Task`, `TaskDetails` |
| Enums | `<Feature><Concept>` | `TaskStatus`, `TaskPriority` |

## Dependency Direction

```
pages → hooks → api
pages → components
components → types
hooks → validators
hooks → types
api → types
```

- Pages orchestrate; they call hooks and render components
- Hooks manage data fetching / mutation logic; they may import from `validators/` and `types/`
- Components are presentational; they receive props and do not call hooks that fetch data or trigger mutations directly. They may be composed within other components or pages. Components may import from `types/` directly.
- API functions may import from `types/` directly
- Do NOT import another feature's internal files — use its `index.ts` exports only
- Cross-feature shared logic belongs in `src/core/`, which follows the same subdirectory conventions (`types/`, `hooks/`, `components/`, `utils/`) and is the only place modules may share code without going through another module's `index.ts`

## Rules

- Do NOT place endpoint calls directly in pages — put them in the `api/` layer
- Do NOT put business logic in components — extract to feature hooks
- Do NOT create deep cross-module imports — `src/modules/tasks/api/tasks.api.ts` must never be imported by `src/modules/users/`
- Every module must have an `index.ts` that defines its public surface
