---
description: "Use when choosing where to put state, creating Zustand stores, deciding between React Query and Zustand, or setting up Context providers. Covers state ownership rules and store structure."
applyTo: "src/**/*.ts, src/**/*.tsx"
---

# State Management Rules

## State Ownership Decision

| State Type | Tool | Location | When to Use |
|-----------|------|----------|-------------|
| **Server state** | React Query | Feature hooks | Any data fetched from the API |
| **App-wide client state** | Zustand | `src/store/` | Truly global UI concerns (theme, sidebar, extended user profile data) |
| **Cross-cutting provider state** | Context | Feature-level provider | Auth session identity (tokens, `isAuthenticated`, user ID), feature-specific shared state |
| **Local UI state** | `useState` / `useReducer` | Component body | Modal open/close, local form input, toggles |

> **Auth vs. profile split:** `useAuth()` provides auth session state (tokens, `isAuthenticated`, user identity from JWT). Extended profile data (display name, avatar, preferences) is stored in `userStore`. Do not read profile fields from `useAuth()` — use `useUserStore()` instead.

**Default rule:** Start with `useState`. Reach for Zustand only when state is shared across unrelated parts of the app.

## React Query (Server State)

Use for all data that originates from the API. Do not duplicate server data in Zustand. Derived values computed from server state must be calculated with `useMemo` inside the consuming component or hook — do not store derived values in Zustand or Context.

```typescript
// ✅ Correct: server data in React Query
const { data, isPending, error } = useTasks({ organizationId, status });

// ❌ Wrong: mirroring server data in Zustand
const { tasks } = useTaskStore(); // avoid
```

## Zustand (Global Client State)

- Only two global stores exist: `uiStore` (theme, sidebar) and `userStore` (profile)
- New stores are only permitted when (1) the state is mutated by at least two unrelated feature subtrees, (2) it cannot be derived from React Query cache, and (3) it does not reflect server data. Document the justification in a comment at the top of the store file.

```typescript
// src/store/uiStore.ts
export const useUiStore = create<UiStoreState>((set) => ({
  theme: APP_CONFIG.DEFAULT_THEME,
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setTheme: (theme) => set({ theme }),
}));

// src/store/userStore.ts
export const useUserStore = create<UserStoreState>((set) => ({
  profile: null,
  setProfile: (profile) => set({ profile }),
}));
```

If a new global store is needed, place it in `src/store/` and follow the same `create<State>` pattern.

## Context (Cross-Cutting Provider State)

Use for auth session and feature-level cross-cutting state that does not belong in Zustand and is not server data.

```typescript
// Auth context lives in src/core/auth/
const { user, isAuthenticated } = useAuth(); // provided by AuthProvider
```

## Local State

Prefer local state for component-specific concerns:

```typescript
const [isOpen, setIsOpen] = useState(false);         // modal
const [search, setSearch] = useState('');             // local filter input
const [activeTab, setActiveTab] = useState('details'); // tab selection
```

## Rules

- Do NOT put server data (anything fetched from the API) in Zustand. For optimistic UI, use React Query's `onMutate` / `cancelQueries` / `setQueryData` pattern. Do not create Zustand state to mirror the pending server value.
- Do NOT create feature-level Zustand stores unless the state must be read or written by code that cannot access a shared React Context ancestor (e.g., non-component utilities, separate React roots)
- Do NOT use Context for state that only needs to live in a single component
- Do NOT use `useReducer` when `useState` is sufficient
