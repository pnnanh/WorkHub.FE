# 🏛️ Frontend Architecture Guidelines

Internal engineering guideline for maintaining and extending the WorkHub frontend consistently over time.

**Audience:** Frontend developers, reviewers, tech leads, and AI coding assistants
**Status:** Active internal guideline
**Goal:** Keep the current architecture maintainable as features and team size grow

---

# 📋 Table of Contents

1. Purpose
2. Core Architecture Decisions
3. Folder Responsibilities
4. Dependency Rules
5. Feature Isolation Rule
6. State Management Rules
7. Page and Component Guidelines
8. Hook Guidelines
9. API and Data Access Guidelines
10. React Query Key Convention
11. Naming Conventions
12. Side Effect Rules
13. Error Handling Guidelines
14. Testing Expectations
15. Review Checklist
16. Anti-Patterns to Avoid
17. AI Coding Instructions
18. Architecture Principle
19. Final Rule

---

# 🎯 Purpose

These guidelines are intended to:

* Preserve the current modular layered architecture
* Reduce ambiguity when adding or refactoring features
* Keep business logic out of bloated page components
* Make state ownership explicit
* Improve maintainability without forcing large rewrites

This document is a working standard. When the team learns a better pattern, update this guide instead of relying on informal habits.

---

# 🧭 Core Architecture Decisions

The frontend uses a **modular layered architecture** with **feature-based organization**.

## What We Keep

* `src/modules` for feature/domain code
* `src/core` for cross-cutting infrastructure
* `src/shared` for reusable UI and generic shared building blocks
* React Query for server state
* Zustand for app-wide client state
* Context for cross-cutting providers
* local component state for feature-local UI concerns

## What We Avoid

* Rewriting the app into a new architecture unless a clear business case exists
* Moving server state into global stores without strong reason
* Letting pages become a dumping ground for every concern in the feature

---

# 📁 Folder Responsibilities

## `src/modules/<feature>/pages`

Pages are screen-level orchestrators.

### Pages should

* read route params
* assemble feature sections
* call feature hooks
* connect data and UI at a high level
* handle page-level layout decisions

### Pages should not

* contain large blocks of derived mapping logic
* own many unrelated UI concerns
* implement detailed data-access logic
* contain reusable presentation fragments that belong in `components`

---

## `src/modules/<feature>/components`

Components are feature-specific UI building blocks.

### Components should

* focus on rendering and UI composition
* receive clear props
* encapsulate a coherent UI concern
* be reusable within the module

### Components should not

* know about unrelated feature flows
* fetch data directly, except when the component is explicitly documented as a container component responsible for owning a query (e.g., annotated with a comment and co-located with its query key)
* duplicate business logic already available in hooks

---

## `src/modules/<feature>/hooks`

Hooks contain feature-specific business and orchestration logic.

### Hooks should

* coordinate queries and mutations
* own local feature state when shared inside a screen flow
* expose a usable API to pages/components
* hide low-level implementation details where reasonable

### Hooks should not

* render JSX
* mix unrelated concerns into one large hook
* become a second page component in disguise

---

## `src/modules/<feature>/api`

API files are the data access layer.

### API files should

* call REST or GraphQL endpoints
* normalize transport-level responses when needed
* return typed responses

### API files should not

* contain UI concerns
* depend on React components
* contain page orchestration logic

---

## `src/core`

Use `core` for cross-cutting infrastructure only.

Examples:

* API client configuration
* auth infrastructure
* generic hooks
* platform utilities
* app-wide types

Do not move feature-specific business logic into `core` just because it is used in more than one place once or twice.

Place shared domain model types (e.g., `Task`, `User`, `Organization`) that are used across multiple feature modules in `src/core/types/`. Do not duplicate these types per feature module.

---

## `src/shared`

Use `shared` for reusable presentation and generic building blocks.

Examples:

* buttons
* inputs
* cards
* modals
* layout primitives
* common feedback components

Do not move something into `shared` until the pattern appears in at least three places. Three occurrences is the concrete threshold for 'genuinely reusable and stable'.

---

# 🔄 Dependency Rules

Default dependency direction:

```
pages -> hooks -> api
pages -> components
components -> shared
shared -> core  (only for generic utilities)
hooks -> core
api -> core
```

## Allowed

* feature pages importing feature hooks/components
* feature hooks importing feature api files and core utilities
* feature components importing shared UI components
* shared components importing core utilities when generic

## Avoid

* `shared` importing feature modules
* feature `api` importing page/component logic
* pages directly embedding transport logic
* modules depending heavily on each other's internals

If a module needs another module's internals frequently, re-evaluate the boundary.

---

# 🧱 Feature Isolation Rule

Feature modules should remain internally cohesive and externally minimal.

Modules should **not import internal implementation details from other modules**.

## Allowed

```
modules/tasks/pages -> modules/tasks/hooks
modules/tasks/hooks -> modules/tasks/api
modules/tasks/components -> modules/tasks/hooks
```

## Avoid

```
modules/tasks/hooks -> modules/chat/api
modules/chat/components -> modules/organizations/hooks
modules/tasks/api -> modules/users/components
```

If cross-feature interaction is required, apply this prioritized order:

1. If the interaction is UI-only, use shared domain primitives.
2. If it involves data access, use public module APIs (`modules/<feature>/index.ts` exports) and import only from there. Do not import directly from `modules/<otherFeature>/api`.
3. If it requires coordination logic, use an explicit integration hook in `core`.
4. Prefer backend orchestration only when client-side coordination creates tight coupling.

Avoid tightly coupling feature modules together.

---

# 🧠 State Management Rules

Use the smallest valid scope for state.

## Use React Query for server state

Use when the state:

* comes from the backend
* needs caching or invalidation
* has loading/error lifecycle
* is shared by multiple screens or views via query cache

Examples:

* task lists
* organization details
* notifications
* chat message history

---

## Use Zustand for app-wide client state

Use when the state:

* is client-owned
* must survive across unrelated screens
* is not just a server cache mirror

Examples:

* UI preferences
* globally relevant user/session client state
* app shell toggles

---

## Use Context for cross-cutting concerns

Use when the state or behavior is provider-like.

Examples:

* auth context
* accessibility settings
* future theme providers

Do not use Context as a general dumping ground for feature state.

---

## Use local state for screen-local UI state

Use when the state:

* is confined to one screen or small subtree
* does not need persistence across pages
* is tightly coupled to UI interaction

Examples:

* modal open/close
* active tab
* search input before query submission
* inline editor state

---

# 🧩 Page and Component Guidelines

## Page Design Rule

A page should answer:

* What data does this screen need?
* What high-level actions does this screen expose?
* Which sections compose this screen?

If a page also contains 3 or more of these, it is too large:

* multiple independent local UI concerns
* heavy mapping logic
* modal workflows
* mutation orchestration
* responsive panel state
* form lifecycle details

Extract logic into hooks and UI sections.

---

## Practical Heuristics

Refactor when a page has several of these signals:

* 5 or more unrelated `useState` calls
* multiple mutations and queries
* several UI sections with independent concerns
* disabled hook dependency linting
* large inline mapping logic

---

# 🪝 Hook Guidelines

## Prefer hooks for orchestration logic

Extract a hook when logic is:

* reused across components
* too detailed for a page
* centered around a named concern

Examples:

```
useTaskFilters
useTaskActions
useChatRoomSelection
useChatMessageEditor
```

---

## Hook Design Rules

* name hooks after the concern
* expose a small API
* keep side effects explicit
* avoid mixing unrelated concerns

---

# 🔌 API and Data Access Guidelines

## API Layer Rules

* for feature code, all transport calls go through module `api` or `core/api`
* keep endpoint details out of pages
* normalize response shape
* keep request/response typing explicit

---

# 🔑 React Query Key Convention

Query keys must follow this structure:

```
['feature', 'resource']
['feature', 'resource', id]
['feature', 'resource', params]
```

Examples:

```
['tasks', 'list']
['tasks', 'detail', taskId]
['chat', 'messages', roomId]
['organization', 'members', orgId]
```

Avoid vague keys:

```
['data']
['list']
['items']
```

Additional guidance:

* always start keys with stable feature/resource prefixes
* include params only when they change fetched data
* keep key factories colocated in the same feature when possible

---


# 🏷 Naming Conventions

## Hooks

Pattern:

```
use<Feature><Concern>
```

Examples:

```
useTaskFilters
useChatRoomSelection
useOrganizationMembers
```

---

## API Functions

Pattern:

```
verb + resource
```

Examples:

```
getTasks
createTask
updateTask
deleteTask
getOrganizationMembers
```

---

## Components

Examples:

```
TaskList
ChatComposer
OrganizationMemberRow
StatisticsPanel
```

Avoid generic names like:

```
Component
Thing
HelperComponent
```

---

# ⚡ Side Effect Rules

Side effects must never run during render.

Allowed locations:

* `useEffect`
* React Query mutations
* event handlers

Avoid:

```
const data = fetchTasks()
```

Prefer:

```
useQuery(...)
```

---

# ⚠️ Error Handling Guidelines

Core rules:

* always show user-friendly error messages
* never silently swallow errors
* prefer consistent error conversion
* In `api` layer functions, convert HTTP error responses to typed error objects before throwing (e.g., `{ status: number, code: string, message: string }`). Do not throw raw `Response` objects or untyped errors. Features should check `error.status` to distinguish 403/404/5xx cases and render appropriate UI.

Query errors should:

* render consistent UI
* allow retry where possible

Mutation errors should:

* use React Query mutation state
* handle intentionally when using try/catch

---

# 🧪 Testing Expectations

Minimum expectations:

* test orchestration hooks
* test critical page flows
* test error states
* prefer behavioral tests over snapshots

Testing priorities:

1. Business hooks
2. Page flows
3. Permissions
4. Shared utilities

---

# ✅ Review Checklist

### Architecture

* correct folder?
* boundaries respected?
* no direct cross-feature internal imports?
* if cross-feature import exists, does it use a public module API?

### State

* correct scope?
* server state kept in React Query instead of client store?

### Page complexity

* page acting as orchestrator?
* page has 5 or more unrelated `useState` calls?
* heavy mapping or modal orchestration that should move to hooks/components?

### Side effects

* dependencies correct?
* no new hook dependency lint suppressions without explicit rationale?

### Testing

* high-risk logic covered?
* if logic moved from page to hook, was hook behavior tested?

---

# 🚫 Anti-Patterns to Avoid

* bloated page components
* storing backend cache in Zustand
* moving feature code to core too early
* unstable widgets in shared
* disabling hook lint rules
* duplicating error handling logic
* deep prop chains

---

# 🤖 AI Coding Instructions

AI assistants should:

1. Respect module boundaries.
2. Prefer extracting feature hooks.
3. Keep API calls inside `api`.
4. Prefer React Query for server state.
5. Avoid new global stores without strong reason.
6. Avoid direct cross-feature internal imports.
7. If cross-feature access is necessary, import only via public module APIs.

If unsure, prefer **local scope first**.

---

# 🔄 Architecture Principle

Prefer **local solutions before global abstractions**.

Do not introduce shared abstractions until the pattern appears **three times**. This is the same threshold that governs moving code into `src/shared`.

Premature abstraction increases coupling.

---

# 📌 Final Rule

The goal is not perfect abstraction.

The goal is to keep the frontend:

* easy to understand
* easy to change
* safe to extend

Prefer **small, explicit, maintainable improvements** over large structural rewrites.
