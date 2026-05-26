# 📁 WorkHub Frontend - Project Structure

**Last Updated:** March 9, 2026  
**Purpose:** Complete source code structure reference for developers maintaining and extending the project

> **Important:** This document describes the canonical file and folder structure. New features MUST follow this structure to maintain consistency.

---

## 📋 Table of Contents

1. Project Root
2. Source Code Structure
3. Module Architecture
4. Core System
5. Shared Resources
6. Configuration Files
7. Naming Conventions
8. Adding New Features

---

## 📂 Project Root

```text
WorkHub.FE/
├── .github/                  # GitHub Actions workflows and CI/CD
│   └── workflows/           # Automated build, test, deploy workflows
│
├── docs/                     # 📚 Project documentation
│   ├── README.md            # Documentation navigation hub
│   ├── setup.md             # Onboarding guide
│   ├── architecture.md      # System architecture
│   ├── guidelines.md        # Internal engineering rules
│   ├── dev-guide.md         # Development practices
│   ├── components.md        # UI component reference
│   ├── deploy.md            # Deployment guide
│   ├── contributing.md      # Contribution guidelines
│   ├── reference.md         # Troubleshooting, FAQ, glossary
│   ├── structure.md         # This file — source structure
│   ├── codegen.md           # Code generation rules
│   ├── modules/             # Module-specific documentation (11 files)
│   │   ├── 01_AUTH.md
│   │   ├── 02_USERS.md
│   │   ├── 03_ORGANIZATIONS.md
│   │   ├── 04_TEAMS.md
│   │   ├── 05_TASKS.md
│   │   ├── 06_CALENDAR.md
│   │   ├── 07_MEETINGS.md
│   │   ├── 08_CHAT.md
│   │   ├── 09_NOTIFICATIONS.md
│   │   ├── 10_FILES.md
│   │   └── 11_AUDITLOG.md
│   └── backend-reference/   # Backend API and business logic reference
│       ├── README.md
│       ├── API_REFERENCE.md
│       ├── GRAPHQL.md
│       ├── DATABASE_ER_DIAGRAM.md
│       ├── BACKEND_GUIDE.md
│       └── BUSINESS_RULES.md
│
├── public/                   # Static assets served directly
│   ├── locales/             # Translation files (i18n)
│   │   ├── en/              # English translations
│   │   │   ├── admin.json
│   │   │   ├── auth.json
│   │   │   ├── calendar.json
│   │   │   ├── chat.json
│   │   │   ├── common.json
│   │   │   ├── files.json
│   │   │   ├── meetings.json
│   │   │   ├── organizations.json
│   │   │   ├── settings.json
│   │   │   ├── tasks.json
│   │   │   ├── teams.json
│   │   │   └── users.json
│   │   └── vi/              # Vietnamese translations (same structure)
│   └── vite.svg             # Vite logo
│
├── scripts/                  # Utility scripts for development
│   ├── check-deps.ps1       # Check dependencies compatibility
│   ├── clean-install.ps1    # Clean installation (delete node_modules + reinstall)
│   └── README.md            # Scripts documentation
│
├── src/                      # 🎯 Main source code (detailed below)
│
├── tools/                    # Development tools and utilities
│   └── setup-frontend.ps1   # Initial frontend setup script
│
├── .gitignore               # Git ignore patterns
├── .env.development         # Development environment variables
├── .env.staging             # Staging environment variables (not committed)
├── .env.production          # Production environment variables (not committed)
│
├── eslint.config.js         # ESLint configuration
├── postcss.config.js        # PostCSS configuration (for Tailwind)
├── tailwind.config.js       # Tailwind CSS configuration
├── tsconfig.json            # TypeScript base configuration
├── tsconfig.app.json        # TypeScript config for app code
├── tsconfig.node.json       # TypeScript config for Node.js code (Vite)
│
├── vite.config.ts           # Vite bundler configuration
├── vite.config.js           # Vite config (JavaScript)
├── vite.config.d.ts         # Vite config type definitions
├── vitest.config.ts         # Vitest test runner configuration
│
├── package.json             # NPM dependencies and scripts
├── package-lock.json        # Locked dependency versions
│
├── index.html               # HTML entry point
└── README.md                # Project README
```

---

## 🎯 Source Code Structure

### Overview

```text
src/
├── main.tsx                 # 🚀 Application entry point
├── App.tsx                  # Root React component
├── App.css                  # App-level styles
├── index.css                # Global styles and Tailwind imports
│
├── assets/                  # Static assets (fonts, icons, images)
├── config/                  # Application configuration
├── core/                    # Core system functionality (API, auth, hooks)
├── modules/                 # Feature modules (14 modules)
├── router/                  # Routing configuration
├── shared/                  # Shared components and utilities
├── store/                   # Global state management (Zustand)
├── styles/                  # Global styles and themes
└── test/                    # Test configuration and utilities
```

---

## 📦 Detailed Structure

### `/src` - Root Level Files

| File | Purpose |
| ------ | --------- |
| `main.tsx` | **Application entry point** - Renders React app, sets up providers (QueryClient, Router, i18n) |
| `App.tsx` | **Root component** - Main app shell, router outlet, global providers |
| `App.css` | **App-level styles** - Styles specific to App component |
| `index.css` | **Global styles** - Tailwind imports, CSS reset, global utilities |

---

### `/src/assets` - Static Assets

```text
assets/
├── fonts/                   # Custom web fonts
├── icons/                   # SVG icons, icon sets
└── images/                  # Images, logos, graphics
```

**Purpose:** Store static assets imported in components (not public assets)

### Usage

```tsx
import logo from '@/assets/images/logo.svg';
import CustomIcon from '@/assets/icons/custom-icon.svg';
```

---

### `/src/config` - Application Configuration

```text
config/
├── api.config.ts            # API endpoints, base URLs
├── app.config.ts            # App settings (name, version, features)
├── i18n.config.ts           # i18next configuration
└── routes.config.ts         # Route definitions and paths
```

| File | Purpose | Example |
| ------ | --------- | --------- |
| `api.config.ts` | API base URLs, endpoints, timeouts | `export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL` |
| `app.config.ts` | App-wide constants and settings | `export const APP_NAME = 'WorkHub'` |
| `i18n.config.ts` | i18next setup, language detection, namespaces | Configures translation loading |
| `routes.config.ts` | Route path constants | `export const ROUTES = { TASKS: '/tasks' }` |

**Best Practice:** All configuration should be defined here, not hardcoded in components.

---

### `/src/core` - Core System

```text
core/
├── accessibility/           # Accessibility features
│   └── AccessibilityProvider.tsx  # A11y context and utilities
│
├── api/                     # API clients and configurations
│   ├── api-client.ts        # Generic API client wrapper
│   ├── axios.config.ts      # Axios instance with interceptors
│   ├── graphql.config.ts    # GraphQL client (Apollo/urql)
│   ├── signalr.config.ts    # SignalR real-time connection
│   └── system.api.ts        # System-level API calls (health, version)
│
├── auth/                    # Authentication system
│   ├── auth.context.tsx     # Auth context provider
│   ├── auth.service.ts      # Auth service (login, logout, token refresh)
│   └── token.store.ts       # In-memory access token store
│
├── hooks/                   # Core React hooks
│   ├── useApi.ts            # Query/mutation wrappers
│   ├── useAuth.ts           # Auth consumer hook
│   ├── useDebounce.ts       # Debounce hook
│   ├── useSessionTimeout.ts # Inactivity session timeout
│   └── [other utility hooks]
│
├── preferences/             # User preferences management
│   └── PreferencesProvider.tsx  # User settings context
│
├── types/                   # Core TypeScript types
│   ├── api.types.ts         # API response types
│   ├── common.types.ts      # Common shared types
│   └── entity.types.ts      # Domain entity types
│
└── utils/                   # Core utility functions
    ├── date.utils.ts        # Date formatting, manipulation
    ├── string.utils.ts      # String helpers
    ├── validation.utils.ts  # Validation helpers
    └── [other utilities]
```

**Purpose:** Core functionality used across the entire application

### Key Points

- `core/api/` - All API communication goes through here
- `core/auth/` - Authentication state and token management
- `core/hooks/` - Reusable React hooks (NOT business logic hooks)
- `core/utils/` - Pure utility functions (no React dependencies)

---

### `/src/modules` - Feature Modules

```text
modules/
├── admin/                   # Admin panel
├── auditlog/               # Audit log viewer
├── auth/                   # Authentication UI (login, register)
├── calendar/               # Calendar and events
├── chat/                   # Real-time chat
├── dashboard/              # Dashboard/home page
├── files-storage/          # File management
├── meetings/               # Meeting management
├── notifications/          # Notification center
├── organizations/          # Organization management
├── settings/               # User settings
├── tasks/                  # Task management
├── teams/                  # Team collaboration
└── users/                  # User management
```

### Each module follows this structure

```text
[module-name]/
├── api/                     # Module-specific API calls
│   └── [module].api.ts      # API functions for this module
│
├── components/              # UI components (internal to module)
│   ├── [Component].tsx
│   └── index.ts             # Export barrel
│
├── hooks/                   # Module-specific hooks
│   ├── use[Module].ts       # Query hooks (useQuery)
│   ├── use[Module]Mutations.ts  # Mutation hooks (useMutation)
│   └── index.ts             # Export barrel
│
├── pages/                   # Page components (route endpoints)
│   ├── [Module]Page.tsx     # Main page
│   ├── [Module]DetailPage.tsx   # Detail/edit page
│   └── index.ts             # Export barrel
│
├── types/                   # Module-specific TypeScript types
│   └── [module].types.ts
│
└── validators/              # Form validation schemas (Zod)
    └── [module].validators.ts
```

### Example: `/src/modules/tasks`

```text
tasks/
├── api/
│   └── tasks.api.ts         # getTasks(), createTask(), updateTask(), deleteTask()
├── components/
│   ├── TaskCard.tsx         # Task card component
│   ├── TaskList.tsx         # Task list component
│   ├── TaskFilters.tsx      # Filter component
│   └── index.ts
├── hooks/
│   ├── useTasks.ts          # useQuery for tasks
│   ├── useTaskMutations.ts  # useMutation for create/update/delete
│   └── index.ts
├── pages/
│   ├── TasksPage.tsx        # /tasks - list view
│   ├── TaskDetailPage.tsx   # /tasks/:id - detail view
│   └── index.ts
├── types/
│   └── task.types.ts        # Task, TaskStatus, TaskPriority types
└── validators/
    └── task.validators.ts   # taskSchema (Zod)
```

### Module Rules

- ✅ Each module is **self-contained**
- ✅ Modules communicate via **core/api/** or **store/**
- ✅ Share UI components via **shared/components/**
- ❌ Never import directly from another module
- ❌ No circular dependencies

---

### `/src/router` - Routing

```text
router/
├── index.tsx                # Main router configuration
├── PrivateRoute.tsx         # Protected route wrapper
└── preload.ts               # Route preloading logic
```

| File | Purpose |
| ------ | --------- |
| `index.tsx` | React Router setup, route definitions, lazy loading |
| `PrivateRoute.tsx` | HOC for authenticated routes, redirects to login if not authenticated |
| `preload.ts` | Preload critical data before route renders |

### Usage (2)

```tsx
// router/index.tsx
const TasksPage = lazy(() => import('@/modules/tasks/pages/TasksPage'));

<Route 
  path="/tasks" 
  element={
    <PrivateRoute>
      <Suspense fallback={<PageLoader />}>
        <TasksPage />
      </Suspense>
    </PrivateRoute>
  } 
/>
```

---

### `/src/shared` - Shared Resources

```text
shared/
├── components/              # Reusable UI components
│   ├── errors/              # Error components
│   │   ├── ErrorBoundary.tsx
│   │   └── ErrorFallback.tsx
│   │
│   ├── feedback/            # User feedback components
│   │   ├── Alert.tsx
│   │   ├── Modal.tsx
│   │   ├── Toast.tsx
│   │   └── Spinner.tsx
│   │
│   ├── forms/               # Form components
│   │   ├── Input.tsx
│   │   ├── Select.tsx
│   │   ├── Checkbox.tsx
│   │   ├── DatePicker.tsx
│   │   ├── FileUpload.tsx
│   │   └── Form.tsx         # React Hook Form wrapper
│   │
│   ├── layout/              # Layout components
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   ├── Footer.tsx
│   │   ├── PageLayout.tsx
│   │   └── Container.tsx
│   │
│   └── ui/                  # Basic UI components
│       ├── Button.tsx
│       ├── Card.tsx
│       ├── Badge.tsx
│       ├── Avatar.tsx
│       ├── Table.tsx
│       └── [other UI components]
│
└── constants/               # Shared constants
    ├── api.constants.ts     # API constants (status codes, headers)
    ├── app.constants.ts     # App constants (roles, permissions)
    └── date.constants.ts    # Date formats, locales
```

**Purpose:** Reusable components and constants used across multiple modules

### Component Guidelines

- Keep components **generic** and **configurable**
- No business logic (use in modules instead)
- Fully typed with TypeScript
- Include JSDoc comments

### Example

```tsx
/**
 * Reusable button component
 * @param variant - Button style variant
 * @param size - Button size
 * @param disabled - Disabled state
 */
export function Button({ variant, size, disabled, children }: ButtonProps) {
  // Implementation
}
```

---

### `/src/store` - Global State

```text
store/
├── index.ts                 # Export all stores
├── uiStore.ts               # UI state (sidebar, theme, modals)
└── userStore.ts             # Current user state
```

**Purpose:** Global application state using Zustand

### Store Pattern

```tsx
// store/uiStore.ts
import { create } from 'zustand';

interface UiState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  setSidebarOpen: (value: boolean) => void;
  setTheme: (value: 'light' | 'dark') => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: true,
  theme: 'light',
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setTheme: (theme) => set({ theme }),
}));
```

### Usage (3)

```tsx
const { sidebarOpen, setSidebarOpen } = useUiStore();
```

---

### `/src/styles` - Global Styles

```text
styles/
├── global.css               # Global CSS styles
└── themes/                  # Theme definitions
    ├── light.css
    └── dark.css
```

**Purpose:** Global styles, CSS variables, theme definitions

---

### `/src/test` - Test Utilities

```text
test/
├── setupTests.ts            # Vitest setup, global test config
├── test-utils.tsx           # Testing utilities (custom render, mocks)
└── msw/                     # Mock Service Worker handlers
    ├── handlers.ts          # API mock handlers
    └── server.ts            # MSW server setup
```

**Purpose:** Test configuration and utilities

---

## 🏗️ Module Architecture

### Standard Module Structure

Every feature module follows this pattern:

```text
[module]/
├── api/                     # Backend integration
│   └── [module].api.ts
├── components/              # UI components
├── hooks/                   # React Query hooks
├── pages/                   # Route pages
├── types/                   # TypeScript types
└── validators/              # Zod schemas
```

### When to Create a New Module

Create a new module when:

- ✅ Adding a new major feature (e.g., new domain entity)
- ✅ Feature has multiple related components
- ✅ Feature needs dedicated routes
- ✅ Feature has its own API endpoints

**Don't** create a module for:

- ❌ Simple utility functions (use `core/utils/`)
- ❌ Reusable UI components (use `shared/components/`)
- ❌ Single-page features (add to existing module)

---

## 📝 Naming Conventions

### Files

| Type | Convention | Example |
| ------ | ------------ | --------- |
| React Components | PascalCase.tsx | `TaskCard.tsx`, `UserProfile.tsx` |
| Hooks | camelCase.ts with "use" prefix | `useTasks.ts`, `useAuth.ts` |
| Utilities | camelCase.ts | `date.utils.ts`, `string.utils.ts` |
| Types | camelCase.types.ts | `task.types.ts`, `user.types.ts` |
| Constants | camelCase.constants.ts | `api.constants.ts` |
| API files | camelCase.api.ts | `tasks.api.ts` |
| Validators | camelCase.validators.ts | `task.validators.ts` |
| Tests | *.test.tsx or*.test.ts | `TaskCard.test.tsx` |
| Config | camelCase.config.ts | `api.config.ts` |

### Folders

| Type | Convention | Example |
| ------ | ------------ | --------- |
| Modules | kebab-case | `tasks/`, `files-storage/` |
| Components | kebab-case | `shared/components/forms/` |
| Core folders | kebab-case | `core/`, `core/api/` |

### Code Elements

| Type | Convention | Example |
| ------ | ------------ | --------- |
| Components | PascalCase | `TaskCard`, `UserProfile` |
| Functions | camelCase | `getTasks()`, `formatDate()` |
| Hooks | camelCase with "use" | `useTasks()`, `useAuth()` |
| Constants | UPPER_SNAKE_CASE | `API_BASE_URL`, `MAX_FILE_SIZE` |
| Types/Interfaces | PascalCase | `Task`, `User`, `ApiResponse<T>` |
| Enums | PascalCase | `TaskStatus`, `UserRole` |

---

## ➕ Adding New Features

### Step 1: Determine Scope

### Is it a new module

- If yes: Create new folder in `/src/modules/`
- If no: Add to existing module

### Step 2: Create Module Structure

```bash
# Create module structure
mkdir -p src/modules/[module-name]/{api,components,hooks,pages,types,validators}

# Create base files
touch src/modules/[module-name]/api/[module].api.ts
touch src/modules/[module-name]/types/[module].types.ts
touch src/modules/[module-name]/pages/[Module]Page.tsx
```

### Step 3: Implement Components

Follow this order:

1. **Types** (`types/[module].types.ts`) - Define data structures
2. **API** (`api/[module].api.ts`) - Backend integration
3. **Validators** (`validators/[module].validators.ts`) - Form validation
4. **Hooks** (`hooks/use[Module].ts`) - React Query hooks
5. **Components** (`components/`) - UI components
6. **Pages** (`pages/`) - Route pages

### Step 4: Add Routes

```tsx
// router/index.tsx
const ModulePage = lazy(() => import('@/modules/[module]/pages/[Module]Page'));

// Add to routes
<Route path="/[module]" element={<PrivateRoute><ModulePage /></PrivateRoute>} />
```

### Step 5: Add Translations

```json
// public/locales/en/[module].json
{
  "title": "Module Title",
  "description": "Module description"
}
```

### Step 6: Update Documentation

```bash
# Create module documentation
touch docs/modules/[NUMBER]_[MODULE].md
```

---

## 🔒 Best Practices

### Import Rules

```tsx
// ✅ Good - Use path aliases
import { Button } from '@/shared/components';
import { useTasks } from '@/modules/tasks/hooks';
import { API_BASE_URL } from '@/config/api.config';

// ❌ Bad - Relative paths
import { Button } from '../../../shared/components';
```

### Module Isolation

```tsx
// ❌ Bad - Don't import from other modules
import { TaskCard } from '@/modules/tasks/components/TaskCard';

// ✅ Good - Share via shared/components
import { TaskCard } from '@/shared/components';
```

### Type Safety

```tsx
// ✅ Good - Fully typed
interface Task {
  id: string;
  title: string;
  status: TaskStatus;
}

export function TaskCard({ task }: { task: Task }) {
  // ...
}

// ❌ Bad - Using any
export function TaskCard({ task }: { task: any }) {
  // ...
}
```

### File Organization

```tsx
// ✅ Good - Clear exports
// components/index.ts
export { TaskCard } from './TaskCard';
export { TaskList } from './TaskList';

// Module file
import { TaskCard, TaskList } from './components';

// ❌ Bad - No barrel exports
import { TaskCard } from './components/TaskCard';
import { TaskList } from './components/TaskList';
```

---

## 📊 Project Statistics

### Current Structure

- **14 modules** (admin, auditlog, auth, calendar, chat, dashboard, files-storage, meetings, notifications, organizations, settings, tasks, teams, users)
- **7 core documentation files**
- **11 module documentation files**
- **19 backend reference files**
- **Tech Stack:** React 18, TypeScript, Vite, TanStack Query, Zustand, Tailwind CSS

---

## 🔗 Related Documentation

- [Architecture Guide](architecture.md) - High-level architecture
- [Development Guide](dev-guide.md) - Development workflow
- [Module Documentation](modules/) - Individual module docs
- [Component Library](components.md) - UI components

---

## 📞 Questions

If you're unsure where to put something:

1. Check existing similar features
2. Consult [Architecture Guide](architecture.md)
3. Ask the team
4. Document your decision

---

**Remember:** Consistency is key. Follow the established patterns to keep the codebase maintainable! 🚀
