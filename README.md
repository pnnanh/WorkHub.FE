# WorkHub Frontend

Modern web application for WorkHub company management system.

## Tech Stack

- **Framework:** React 19
- **Language:** TypeScript 6
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS 4
- **State Management:** Auth Context + Zustand + TanStack Query
- **Routing:** React Router v7
- **API Client:** Axios
- **Real-time:** SignalR
- **Forms:** React Hook Form + Zod

## Prerequisites

- Node.js 18+
- npm/pnpm/yarn

## Quick Start

```bash
# Install dependencies
npm install  # or pnpm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Environment Variables

Copy `.env.example` to `.env.development`:

```bash
VITE_API_BASE_URL=http://localhost:5188
VITE_SIGNALR_HUB_URL=http://localhost:5188
VITE_APP_NAME=WorkHub
VITE_TELEMETRY_URL=
```

## 📚 Documentation

Complete documentation is available in the `/docs` folder.

**🚀 Start here:** [Documentation Index](docs/INDEX.md)

### Quick Links

- **[Getting Started Guide](docs/GETTING_STARTED.md)** - Complete onboarding guide (Quick Start, Setup, Tech Stack)
- **[Project Structure](docs/PROJECT_STRUCTURE.md)** ⭐ - **Essential!** Complete source code structure reference
- **[Architecture Guide](docs/ARCHITECTURE.md)** - System design, patterns, and module architecture
- **[Development Guide](docs/DEVELOPMENT_GUIDE.md)** - Workflow, code style, API integration, testing
- **[Component Library](docs/COMPONENT_LIBRARY.md)** - Reusable UI components and design system
- **[Deployment Guide](docs/DEPLOYMENT.md)** - Build process and production deployment
- **[Contributing Guide](docs/CONTRIBUTING.md)** - Git workflow, PRs, and code review

### Documentation Structure

```text
docs/
├── INDEX.md                  # 📖 Main documentation navigation hub
├── PROJECT_STRUCTURE.md      # ⭐ Complete source code structure (ESSENTIAL!)
├── GETTING_STARTED.md        # 🚀 Onboarding guide
├── ARCHITECTURE.md           # 🏗️  System architecture
├── DEVELOPMENT_GUIDE.md      # 💻 Day-to-day development
├── COMPONENT_LIBRARY.md      # 🎨 UI components
├── DEPLOYMENT.md             # 🚀 Build & deployment
├── CONTRIBUTING.md           # 🤝 Contributing guidelines
├── REFERENCE.md              # 📖 Troubleshooting, FAQ, Glossary
├── CODEGEN_RULES.md          # 🤖 Code generation rules
├── modules/                  # 📦 Module-specific docs (11 files)
└── backend-reference/        # 📚 Backend API reference (19 files)
```

## Project Structure

**📂 Full documentation:** [PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md)

**Quick overview:**

```text
src/
├── assets/          # Static assets (fonts, icons, images)
├── config/          # Configuration files (API, app, i18n, routes)
├── core/            # Core infrastructure
│   ├── api/         # API client setup (axios, graphql, signalr)
│   ├── auth/        # Authentication system
│   ├── hooks/       # Core React hooks
│   ├── utils/       # Utility functions
│   └── types/       # Global types
├── modules/         # Feature modules (14 modules)
│   ├── admin/       # Admin panel
│   ├── auditlog/    # Audit log viewer
│   ├── auth/        # Authentication UI
│   ├── calendar/    # Calendar & events
│   ├── chat/        # Real-time chat
│   ├── dashboard/   # Dashboard
│   ├── files-storage/  # File management
│   ├── meetings/    # Meeting management
│   ├── notifications/  # Notification center
│   ├── organizations/ # Organization management
│   ├── settings/    # User settings
│   ├── tasks/       # Task management
│   ├── teams/       # Team collaboration
│   └── users/       # User management
├── shared/          # Shared components & constants
│   ├── components/  # Reusable UI components
│   └── constants/   # Shared constants
├── router/          # Routing configuration
├── store/           # Global UI/user state (Zustand)
└── styles/          # Global styles & themes
```

**Each module follows this structure:**

```text
[module]/
├── api/             # API integration
├── components/      # UI components
├── hooks/           # React Query hooks
├── pages/           # Route pages
├── types/           # TypeScript types
└── validators/      # Zod schemas
```

**💡 See [PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md) for complete details:**

- Purpose of every file and folder
- Naming conventions and best practices
- Step-by-step guide for adding new features
- When to create new modules vs. extend existing ones

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Type-check app sources (`tsconfig.build.json`) and build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Development Workflow

1. Start backend API (<http://localhost:5188>)
2. Start frontend dev server (`npm run dev`)
3. Open <http://localhost:5173>
4. Start coding!

## Backend API

- **Base URL:** <http://localhost:5188>
- **Swagger:** <http://localhost:5188/swagger>
- **Modules:** 11 modules, 84 endpoints
- **Real-time:** 2 SignalR hubs (Chat + Notifications)

## Features

- ? User authentication (JWT)
- ? Organization management
- ? Team collaboration
- ? Task tracking
- ? Calendar & scheduling
- ? Meeting management
- ? Real-time chat
- ? Push notifications
- ? File management
- ? Audit logging

## Contributing

See [Contributing Guide](docs/CONTRIBUTING.md) for development guidelines and workflow.

**Quick Links:**

- [Project Structure](docs/PROJECT_STRUCTURE.md) - Source code organization
- [Development Guide](docs/DEVELOPMENT_GUIDE.md) - Development workflow and patterns
- [Code Style Guide](docs/CODEGEN_RULES.md) - Code generation rules
- [Architecture Overview](docs/ARCHITECTURE.md) - System architecture

## License

Private - All rights reserved
