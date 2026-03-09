# 🚀 Getting Started with WorkHub Frontend

Complete guide to get up and running with WorkHub Frontend development.

**Last Updated:** March 2026  
**Estimated Setup Time:** 15 minutes

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Start](#quick-start)
3. [Project Overview](#project-overview)
4. [Technology Stack](#technology-stack)
5. [Development Setup](#development-setup)
6. [First Steps](#first-steps)
7. [Troubleshooting](#troubleshooting)

---

## ⚡ Prerequisites

Before you begin, ensure you have:

- ✅ **Node.js 18+** installed ([Download](https://nodejs.org/))
- ✅ **npm 9+** or **pnpm 8+**
- ✅ **Git** installed
- ✅ **Code Editor** (VS Code recommended)
- ✅ **Backend API running** (or access to staging environment)

**Check your versions:**
```bash
node --version    # Should be v18+ or v20+
npm --version     # Should be 9+ or 10+
git --version     # Any recent version
```

**Recommended VS Code Extensions:**
- ESLint
- Prettier
- TypeScript and JavaScript Language Features
- Tailwind CSS IntelliSense
- GitLens

---

## 🚀 Quick Start

### Step 1: Clone & Install

```bash
# Navigate to project directory
cd c:\MyProject\WorkHub\WorkHub.FE

# Install dependencies
npm install

# Or with pnpm (faster, recommended)
pnpm install
```

**Installation time:** ~2-3 minutes (depends on internet speed)

### Step 2: Environment Configuration

Create `.env.development` file in the root:

```bash
# Copy the example file
cp .env.example .env.development
```

**Edit `.env.development`:**
```env
# API Configuration
VITE_API_BASE_URL=http://localhost:5188
VITE_GRAPHQL_URL=http://localhost:5188/graphql
VITE_SIGNALR_HUB_URL=http://localhost:5188

# App Configuration
VITE_APP_NAME=WorkHub
VITE_APP_VERSION=1.0.0

# Feature Flags
VITE_ENABLE_GRAPHQL=true
VITE_ENABLE_REALTIME=true

# Telemetry (optional)
VITE_TELEMETRY_URL=
```

> **Note:** Make sure the backend API is running on `http://localhost:5188`

### Step 3: Start Development Server

```bash
npm run dev
```

**Expected output:**
```
  VITE v5.4.0  ready in 1234 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
  ➜  press h for help, q to quit
```

**Open browser:** [http://localhost:3000](http://localhost:3000)

### Step 4: Verify Setup

✅ **Test 1: Frontend Loads**
- Navigate to `http://localhost:3000`
- You should see the login page
- No console errors

✅ **Test 2: API Connection**
- Open browser DevTools (F12)
- Check Network tab
- Refresh page
- You should see API requests to `http://localhost:5188`

✅ **Test 3: Hot Module Replacement**
- Edit `src/App.tsx`
- Change some text
- Save file
- Browser should update **without full refresh**

### Step 5: First Login

**Default Test Credentials:**
```
Email:    admin@workhub.com
Password: Admin123!
```

**After login, you should see:**
- Dashboard page
- Navigation sidebar
- User profile in header
- No console errors

---

## 📖 Project Overview

### What is WorkHub?

WorkHub is a **modern, enterprise-grade collaboration platform** for organizations to manage:

- 👥 **Teams & Organizations** - Multi-tenant organization management
- ✅ **Tasks & Projects** - Task tracking and project management  
- 📅 **Calendar & Events** - Shared calendars and event scheduling
- 🤝 **Meetings** - Meeting scheduling with agendas and minutes
- 💬 **Chat & Messaging** - Real-time team communication
- 📁 **File Storage** - Document management and sharing
- 🔔 **Notifications** - Real-time notifications across the platform
- 🔍 **Audit Logs** - Complete audit trail for compliance

**Think of it as:** Slack + Asana + Google Calendar, all integrated!

### Architecture at a Glance

```
┌─────────────────────────────────────────────────────────────┐
│                     WorkHub Frontend                         │
├─────────────────────────────────────────────────────────────┤
│  React 18 + TypeScript + Vite                               │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Feature Modules (11)                     │  │
│  │  ┌─────────┐ ┌─────────┐ ┌────────┐ ┌──────────┐   │  │
│  │  │  Auth   │ │  Tasks  │ │ Chat   │ │ Meetings │...│  │
│  │  └─────────┘ └─────────┘ └────────┘ └──────────┘   │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Core Infrastructure                      │  │
│  │  • API Client (Axios + Apollo)                       │  │
│  │  • Auth Context (JWT)                                │  │
│  │  • State Management (Zustand + React Query)          │  │
│  │  • Real-time (SignalR)                               │  │
│  │  • Routing (React Router v6)                         │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    WorkHub Backend API                       │
│  • REST API • GraphQL API • SignalR Hubs                    │
└─────────────────────────────────────────────────────────────┘
```

### System Modules (11)

| Module | Description | Key Features |
|--------|-------------|--------------|
| **Auth** | Authentication & Authorization | Login, Register, Password Reset, JWT |
| **Users** | User Management | Profiles, Preferences, User Search |
| **Organizations** | Multi-tenant Organizations | Org Management, Members, Roles |
| **Teams** | Team Collaboration | Team Management, Membership |
| **Tasks** | Task Management | CRUD, Assignment, Comments, Checklist |
| **Calendar** | Calendar & Events | Event Scheduling, RSVP, Conflicts |
| **Meetings** | Meeting Management | Scheduling, Agenda, Minutes, Actions |
| **Chat** | Real-time Messaging | Rooms, Messages, Real-time Updates |
| **Notifications** | Notification System | Inbox, Real-time Alerts, Settings |
| **Files** | File Storage | Upload, Download, Sharing, Metadata |
| **AuditLog** | Audit Logging | Activity Tracking, Compliance |

---

## 🛠️ Technology Stack

### Core Technologies

| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| **Framework** | React | 18.3 | UI Framework |
| **Language** | TypeScript | 5.5 | Type Safety |
| **Build Tool** | Vite | 5.4 | Fast Build & HMR |
| **Styling** | Tailwind CSS | 3.x | Utility-first CSS |
| **State (Client)** | Zustand | 5.x | Global State |
| **State (Server)** | TanStack Query | 5.x | Server State & Caching |
| **Routing** | React Router | 7.x | Client-side Routing |
| **HTTP Client** | Axios | Latest | REST API Calls |
| **GraphQL** | Apollo Client | Latest | GraphQL Queries |
| **Real-time** | SignalR | Latest | WebSocket Communication |
| **Forms** | React Hook Form | 7.x | Form Management |
| **Validation** | Zod | 4.x | Schema Validation |
| **Testing** | Vitest + Testing Library | Latest | Unit & Integration Tests |
| **Linting** | ESLint | Latest | Code Quality |
| **Formatting** | Prettier | Latest | Code Formatting |

### Why These Technologies?

**React 18**
- Industry standard with huge ecosystem
- Excellent TypeScript support
- Concurrent features for better UX
- Strong community and resources

**TypeScript**
- Type safety catches bugs early
- Better IDE support and autocomplete
- Easier refactoring
- Self-documenting code

**Vite**
- Lightning-fast development server
- Instant Hot Module Replacement (HMR)
- Optimized production builds
- Modern ESM-based architecture

**Tailwind CSS**
- Utility-first approach speeds development
- Consistent design system
- Small production bundle
- Easy to customize

**Zustand**
- Simple and lightweight
- No boilerplate
- TypeScript-friendly
- DevTools support

**TanStack Query (React Query)**
- Powerful server state management
- Automatic caching and revalidation
- Request deduplication
- Pagination and infinite scroll support

**React Hook Form + Zod**
- Performant form handling
- Type-safe validation
- Great DX with minimal re-renders
- Easy error handling

---

## 🏗️ Development Setup

### Folder Structure Overview

```
WorkHub.FE/
├── src/
│   ├── modules/              # Feature modules (11 modules)
│   │   ├── auth/            # Authentication module
│   │   ├── users/           # Users module
│   │   ├── tasks/           # Tasks module
│   │   └── ...              # Other modules
│   ├── core/                # Core infrastructure
│   │   ├── api/            # API clients (Axios, Apollo, SignalR)
│   │   ├── auth/           # Auth context & guards
│   │   ├── hooks/          # Global custom hooks
│   │   ├── types/          # Global TypeScript types
│   │   └── utils/          # Utility functions
│   ├── shared/              # Shared components
│   │   ├── components/     # Reusable UI components
│   │   └── constants/      # Shared constants
│   ├── router/              # Routing configuration
│   ├── store/               # Zustand stores
│   ├── styles/              # Global styles
│   ├── config/              # App configuration
│   ├── App.tsx             # Root component
│   └── main.tsx            # Entry point
├── public/                  # Static assets
│   └── locales/            # i18n translations (en, vi)
├── docs/                    # Documentation
├── .env.example            # Environment variables example
├── package.json            # Dependencies
├── vite.config.ts          # Vite configuration
├── tailwind.config.js      # Tailwind configuration
└── tsconfig.json           # TypeScript configuration
```

### Module Structure Pattern

Each feature module follows this structure:

```
src/modules/[module-name]/
├── api/                    # API layer
│   ├── [module].api.ts    # REST API functions
│   └── [module].graphql.ts # GraphQL queries/mutations (if used)
├── components/             # Module-specific components
├── hooks/                  # Module-specific hooks
├── pages/                  # Route pages
├── types/                  # TypeScript types
├── validators/             # Zod schemas
└── signalr/               # SignalR hubs (if real-time)
```

### Available Scripts

```bash
# Development
npm run dev              # Start dev server (port 3000)
npm run dev -- --port 3001  # Start on different port

# Build
npm run build           # Production build
npm run preview         # Preview production build

# Code Quality
npm run lint            # Run ESLint
npm run lint:fix        # Fix ESLint issues
npm run format          # Format with Prettier
npm run type-check      # TypeScript type checking

# Testing
npm run test            # Run tests
npm run test:ui         # Run tests with UI
npm run test:coverage   # Generate coverage report

# Utilities
npm run clean           # Clean node_modules and dist
npm run check-deps      # Check for outdated dependencies
```

---

## 🎓 First Steps

### 1. Explore the Codebase

**Start with these key files:**

```bash
# 1. Understand routing
src/router/index.tsx              # Route definitions
src/config/routes.config.ts       # Route constants

# 2. Check API configuration
src/config/api.config.ts          # API endpoints
src/core/api/axios.config.ts      # Axios setup

# 3. Explore a module (Tasks is most complete)
src/modules/tasks/                # Complete module example
src/modules/tasks/pages/          # Task pages
src/modules/tasks/components/     # Task components
src/modules/tasks/hooks/          # Task hooks
src/modules/tasks/api/            # Task API
```

### 2. Make Your First Change

**Exercise: Add a welcome message to Dashboard**

```typescript
// src/modules/dashboard/pages/DashboardPage.tsx
export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Welcome to WorkHub! 🎉</h1>
      {/* Rest of dashboard */}
    </div>
  );
}
```

Save and watch the browser update instantly with HMR!

### 3. Read Module Documentation

Each module has detailed documentation:
- [Auth Module](modules/01_AUTH.md) - Authentication flows
- [Tasks Module](modules/05_TASKS.md) - Most comprehensive example
- [Chat Module](modules/08_CHAT.md) - Real-time patterns
- [All Modules](modules/) - Complete module docs

### 4. Learn Key Patterns

**API Integration:**
```typescript
// 1. Define API function
export const getTask = (id: string) => 
  api.get(`/tasks/${id}`);

// 2. Create hook
export const useTask = (id: string) =>
  useQuery({
    queryKey: ['task', id],
    queryFn: () => getTask(id),
  });

// 3. Use in component
function TaskDetail({ id }: Props) {
  const { data, isLoading } = useTask(id);
  
  if (isLoading) return <Loading />;
  return <div>{data.title}</div>;
}
```

**Form Handling:**
```typescript
const schema = z.object({
  title: z.string().min(1, 'Title required'),
});

function TaskForm() {
  const form = useForm({
    resolver: zodResolver(schema),
  });
  
  const onSubmit = form.handleSubmit((data) => {
    // Handle form submission
  });
  
  return (
    <form onSubmit={onSubmit}>
      <input {...form.register('title')} />
      {form.formState.errors.title && (
        <span>{form.formState.errors.title.message}</span>
      )}
    </form>
  );
}
```

### 5. Follow Development Workflow

```bash
# 1. Create feature branch
git checkout -b feature/add-task-filters

# 2. Make changes
# ...

# 3. Run quality checks
npm run lint
npm run type-check
npm run test

# 4. Commit with conventional commits
git commit -m "feat(tasks): add filter by priority"

# 5. Push and create PR
git push origin feature/add-task-filters
```

---

## 🐛 Troubleshooting

### Port Already in Use

**Problem:** Port 3000 is already in use

**Solution:**
```bash
# Windows PowerShell - Kill process on port
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process

# Or start on different port
npm run dev -- --port 3001
```

### Cannot Connect to API

**Problem:** "Network Error" or "API unreachable"

**Checklist:**
- ✅ Backend is running on correct port (default: 5188)
- ✅ `.env.development` has correct `VITE_API_BASE_URL`
- ✅ No firewall blocking localhost
- ✅ Check browser DevTools Network tab for actual error

### Module Not Found Errors

**Problem:** TypeScript import errors

**Solution:**
```bash
# Clear and reinstall
npm run clean
npm install

# Check path aliases in tsconfig.json
# Restart VS Code TypeScript server: Cmd+Shift+P > "Restart TS Server"
```

### Hot Module Replacement Not Working

**Problem:** Changes don't reflect in browser

**Solution:**
- Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
- Clear Vite cache: Delete `node_modules/.vite`
- Restart dev server

### Build Errors

**Problem:** Production build fails

**Common causes:**
```bash
# Type errors
npm run type-check

# Unused imports
npm run lint:fix

# Missing environment variables
# Check .env.production exists and has all required vars
```

### Tests Failing

**Problem:** Tests fail locally

**Solution:**
```bash
# Clear test cache
npm run test -- --clearCache

# Run specific test file
npm run test -- TaskForm.test.tsx

# Check test setup
cat src/test/setupTests.ts
```

---

## 📚 Next Steps

### Essential Reading

1. **[Architecture](ARCHITECTURE.md)** - System design and patterns
2. **[Development Guide](DEVELOPMENT_GUIDE.md)** - Daily development workflow
3. **[Module Docs](modules/)** - Feature module documentation
4. **[Component Library](COMPONENT_LIBRARY.md)** - Reusable components

### Learning Resources

**Official Documentation:**
- [React Docs](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Guide](https://vitejs.dev/guide/)
- [TanStack Query](https://tanstack.com/query/latest)
- [React Router](https://reactrouter.com/)

**Internal Resources:**
- Backend API Documentation: `docs/backend-reference/`
- Code Generation Rules: `docs/CODEGEN_RULES.md`
- Reference: `docs/REFERENCE.md`

### Get Help

- 💬 **Team Chat:** Ask in the development channel
- 📖 **Full Documentation:** See `docs/INDEX.md`
- 🐛 **Issues:** Check existing issues or create new one
- 👥 **Team:** Reach out to senior developers

---

## ✅ Checklist

Before starting development, ensure:

- [ ] Node.js 18+ installed
- [ ] Dependencies installed (`npm install`)
- [ ] Environment variables configured (`.env.development`)
- [ ] Backend API running
- [ ] Dev server starts successfully (`npm run dev`)
- [ ] Can login with test credentials
- [ ] VS Code extensions installed
- [ ] Read Architecture documentation
- [ ] Read at least one module documentation
- [ ] Know how to run tests and linter
- [ ] Understand Git workflow

**Ready to code? Let's build something amazing! 🚀**
