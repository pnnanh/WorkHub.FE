# ?? WorkHub Frontend - Documentation Index

**Version:** 2.0.0  
**Last Updated:** March 2026  
**Project Type:** React + TypeScript Frontend Application

> **?? Documentation Reorganized:** We've consolidated documentation from 50+ files into comprehensive guides for easier navigation. See Documentation Structure below.

---

## ?? Quick Start

**New to WorkHub?** Start here:

1. **[Getting Started Guide](GETTING_STARTED.md)** ?
   - Quick start and installation
   - Project overview and features
   - Technology stack
   - Development environment setup

---

## ?? Core Documentation

### Essential Guides

| Guide | Description |
| ------- | ------------- |
| **[Project Structure](PROJECT_STRUCTURE.md)** | ? Complete source code structure, file organization, naming conventions |
| **[Architecture](ARCHITECTURE.md)** | System architecture, folder structure, module design, state management, routing |
| **[Guidelines](GUIDELINES.md)** | Internal engineering rules for folder boundaries, state placement, page design, and review |
| **[Development Guide](DEVELOPMENT_GUIDE.md)** | Workflow, code style, components, forms, API integration, testing, error handling |
| **[Component Library](COMPONENT_LIBRARY.md)** | Design system, form components, layout, navigation, data display components |
| **[Deployment](DEPLOYMENT.md)** | Build process, environment config, deployment steps, performance optimization |
| **[Contributing](CONTRIBUTING.md)** | Git workflow, pull requests, code review guidelines, coding standards |
| **[Reference](REFERENCE.md)** | Troubleshooting, FAQ, glossary, keyboard shortcuts, command reference |

---

## ?? Feature Modules

### Module-specific documentation with complete implementation details

| Module | Description |
| -------- | ------------- |
| [Auth](modules/01_AUTH.md) | Authentication, authorization, token management |
| [Users](modules/02_USERS.md) | User profiles, preferences, management |
| [Organizations](modules/03_ORGANIZATIONS.md) | Organization management, settings |
| [Teams](modules/04_TEAMS.md) | Team collaboration, member management |
| [Tasks](modules/05_TASKS.md) | Task management, assignments, tracking |
| [Calendar](modules/06_CALENDAR.md) | Calendar events, scheduling |
| [Meetings](modules/07_MEETINGS.md) | Virtual meetings, conference rooms |
| [Chat](modules/08_CHAT.md) | Real-time messaging, channels |
| [Notifications](modules/09_NOTIFICATIONS.md) | Notification system, preferences |
| [Files](modules/10_FILES.md) | File storage, sharing, management |
| [Audit Log](modules/11_AUDITLOG.md) | Activity logging, compliance tracking |

Each module includes:

- ?? Routes and navigation
- ??? Code map (folder structure)
- ?? API surface (hooks, components)
- ?? Query keys and cache invalidation
- ?? Error handling patterns

---

## ?? Backend Reference

### Backend API and business logic reference for frontend integration

?? **[Backend Reference Folder](backend-reference/README.md)**

Contains:

- **API Reference** - Complete REST API endpoints
- **GraphQL** - Queries, mutations, subscriptions
- **Database** - Schema and ER diagrams
- **Business Logic** - Module-specific backend rules (11 modules)
- **Configuration** - Backend setup and patterns
- **Implementation Status** - Feature tracking

Use this when integrating with backend APIs or understanding business rules.

---

## ?? Quick Links

### Common Tasks

| Task | Where to Look |
| ------ | --------------- |
| ?? Understand project structure | [Project Structure](PROJECT_STRUCTURE.md) ? |
| ?? Add new feature | [Development Guide](DEVELOPMENT_GUIDE.md#workflow) ? [Module Architecture](ARCHITECTURE.md#module-architecture) |
| ?? Create UI component | [Component Library](COMPONENT_LIBRARY.md) ? [Development Guide](DEVELOPMENT_GUIDE.md#components) |
| ?? Integrate API | [Development Guide](DEVELOPMENT_GUIDE.md#api-integration) ? [Backend Reference](backend-reference/API_REFERENCE.md) |
| ?? Write tests | [Development Guide](DEVELOPMENT_GUIDE.md#testing) |
| ?? Deploy to production | [Deployment Guide](DEPLOYMENT.md) |
| ?? Fix issue | [Reference](REFERENCE.md#troubleshooting) |
| ?? Submit PR | [Contributing Guide](CONTRIBUTING.md#pull-request-process) |

### Learning Paths

### Frontend Developer (New)

1. [Getting Started](GETTING_STARTED.md)
2. [Architecture Overview](ARCHITECTURE.md)
3. [Development Guide](DEVELOPMENT_GUIDE.md)
4. Pick a [Module](modules/) to study

### UI/UX Developer

1. [Component Library](COMPONENT_LIBRARY.md)
2. [Development Guide - Components](DEVELOPMENT_GUIDE.md#components)
3. [Architecture - Design Patterns](ARCHITECTURE.md)

### Backend Integration

1. [Development Guide - API Integration](DEVELOPMENT_GUIDE.md#api-integration)
2. [Backend Reference](backend-reference/README.md)
3. [Module Documentation](modules/)

---

## ?? Documentation Structure

**New consolidated structure** (reduced from 50+ files to ~20 comprehensive guides):

```text
docs/
+-- INDEX.md                      # This file - Documentation index
+-- README.md                     # Project overview
¦
+-- PROJECT_STRUCTURE.md          # ? Complete source code structure reference
+-- GETTING_STARTED.md            # ?? Onboarding guide (Quick Start, Setup, Tech Stack)
+-- ARCHITECTURE.md               # ??? System architecture, folder structure
+-- GUIDELINES.md # ?? Internal frontend architecture rules
+-- DEVELOPMENT_GUIDE.md          # ?? Day-to-day development reference
+-- COMPONENT_LIBRARY.md          # ?? UI component reference  
+-- DEPLOYMENT.md                 # ?? Build and deployment guide
+-- CONTRIBUTING.md               # ?? Contribution guidelines
+-- REFERENCE.md                  # ?? Troubleshooting, FAQ, Glossary
¦
+-- modules/                      # Feature module documentation (11 files)
¦   +-- 01_AUTH.md
¦   +-- 02_USERS.md
¦   +-- 03_ORGANIZATIONS.md
¦   +-- 04_TEAMS.md
¦   +-- 05_TASKS.md
¦   +-- 06_CALENDAR.md
¦   +-- 07_MEETINGS.md
¦   +-- 08_CHAT.md
¦   +-- 09_NOTIFICATIONS.md
¦   +-- 10_FILES.md
¦   +-- 11_AUDITLOG.md
¦
+-- backend-reference/            # Backend API and business logic (19 files)
    +-- README.md
    +-- API_REFERENCE.md
    +-- GRAPHQL.md
    +-- DATABASE.md
    +-- DATABASE_ER_DIAGRAM.md
    +-- CONFIGURATION.md
    +-- ADVANCED_FEATURES.md
    +-- IMPLEMENTATION_STATUS.md
    +-- [11 module business logic files]
```

---

## ?? What Changed

**Before:** 50+ documentation files across 8 folders  
**After:** ~20 comprehensive files (7 main guides + 11 modules + backend-reference)

### Benefits

- ? Easier navigation
- ? Less duplication
- ? Comprehensive guides instead of fragmented docs
- ? Better onboarding experience
- ? Preserved all backend reference materials

---

## ?? Finding Information

**?? Tip:** Use your editor's search (Ctrl+F) within individual guide files. Each guide has a table of contents for quick navigation.

### Search Strategies

### Looking for specific topic

1. Check Quick Links table above
2. Search in relevant guide (Architecture, Development, Component Library)
3. Check [Reference](REFERENCE.md) for troubleshooting/FAQ

### Learning a module

1. Read module doc in [modules/](modules/)
2. Check [Backend Reference](backend-reference/) for API details
3. See [Development Guide](DEVELOPMENT_GUIDE.md) for implementation patterns

### Setting up project

1. [Getting Started](GETTING_STARTED.md) - Follow step by step
2. [Reference](REFERENCE.md#troubleshooting) - If you hit issues
3. [Development Guide](DEVELOPMENT_GUIDE.md) - Start coding

---

## ?? Getting Help

### Found an issue with documentation

- Open an issue on GitHub
- Submit a PR with improvements
- Contact: <dev@workhub.com>

### Need development help

- Check [Reference - Troubleshooting](REFERENCE.md#troubleshooting)
- Check [Reference - FAQ](REFERENCE.md#faq)
- Ask in team chat

---

## ?? Contributing to Documentation

See [Contributing Guide](CONTRIBUTING.md) for guidelines on improving documentation.

### Quick tips

- Keep language clear and concise
- Include code examples
- Update table of contents
- Test all code samples
- Add screenshots for UI changes

---

### Happy coding

- Integrate endpoint: [API Integration](development/05_API_INTEGRATION.md)
- Add translations: [Internationalization](development/08_I18N.md)
- Debug issue: [Troubleshooting](reference/TROUBLESHOOTING.md)

### Package Scripts

```bash
npm run dev
npm run build
npm run lint
npm test
npm run preview
```

### Key Technologies

- React
- TypeScript
- Vite
- Tailwind CSS
- Zustand
- TanStack Query
- React Hook Form
- Zod
- Axios
- SignalR

---

## Getting Help

- Search docs first
- Check [FAQ](reference/FAQ.md)
- Use [Troubleshooting](reference/TROUBLESHOOTING.md)
- Follow [Contributing Guide](contributing/01_CONTRIBUTING.md)

---

Happy coding.
