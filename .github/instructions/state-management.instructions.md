---
description: "Use when choosing where to put state, creating Zustand stores, deciding between React Query and Zustand, or setting up Context providers. Covers state ownership rules and store structure."
applyTo: "src/**/*.ts, src/**/*.tsx"
---

# State Management Rules

## State Ownership Decision

| State Type | Tool | Location | When to Use |
|-----------|------|----------|-------------|
| **Server state** | React Query | Feature hooks | Any data fetched from the API |
| **App-wide client state** | Zustand | `src/store/` | Truly global UI concerns (theme, sidebar, user profile) |
| **Cross-cutting provider state** | Context | Feature-level provider | Auth session, feature-specific shared state |
| **Local UI state** | `useState` / `useReducer` | Component body | Modal open/close, local form input, toggles |

**Default rule:** Start with `useState`. Reach for Zustand only when state is shared across unrelated parts of the app.

## React Query (Server State)

Use for all data that originates from the API. Do not duplicate server data in Zustand.

```typescript
// ✅ Correct: server data in React Query
const { data, isPending, error } = useTasks({ organizationId, status });

// ❌ Wrong: mirroring server data in Zustand
const { tasks } = useTaskStore(); // avoid
```

## Zustand (Global Client State)

- Only two global stores exist: `uiStore` (theme, sidebar) and `userStore` (profile)
- New stores require clear justification that the state is truly global and not server-derived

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

- Do NOT put server data (anything fetched from the API) in Zustand
- Do NOT create feature-level Zustand stores unless state genuinely needs to persist across independent renders outside React's tree
- Do NOT use Context for state that only needs to live in a single component
- Do NOT use `useReducer` when `useState` is sufficient
