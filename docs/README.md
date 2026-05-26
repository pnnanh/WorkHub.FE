# 📚 WorkHub Frontend — Docs

**Version:** 2.0.0  
**Project Type:** React + TypeScript Frontend Application

---

## 🚀 Quick Start

**New to WorkHub?** Start here:

**[setup.md](setup.md)** — Prerequisites, quick start, tech stack, dev environment

---

## 📖 Core Documentation

| Guide | Description |
| ------- | ------------- |
| **[structure.md](structure.md)** | Complete source code layout, file organization, naming conventions |
| **[architecture.md](architecture.md)** | System architecture, module design, state management, routing |
| **[guidelines.md](guidelines.md)** | Internal engineering rules: folder boundaries, state placement, review checklist |
| **[dev-guide.md](dev-guide.md)** | Day-to-day: workflow, code style, forms, API integration, testing, error handling |
| **[components.md](components.md)** | Design system, form/layout/navigation/data display components |
| **[deploy.md](deploy.md)** | Build process, environment config, deployment steps |
| **[contributing.md](contributing.md)** | Git workflow, pull requests, code review guidelines |
| **[reference.md](reference.md)** | Troubleshooting, FAQ, glossary, keyboard shortcuts |
| **[codegen.md](codegen.md)** | Code generation rules for AI assistants and automated scaffolding |

---

## 🧩 Feature Modules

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

Each module doc includes: routes, code map, API surface (hooks/components), query keys, error handling patterns.

---

## 🔧 Backend Reference

**[backend-reference/README.md](backend-reference/README.md)** — REST API endpoints, GraphQL schema, database ER diagrams, business rules, configuration.

---

## 🔗 Quick Links

| Task | Where to Look |
| ------ | --------------- |
| Understand project structure | [structure.md](structure.md) |
| Add new feature | [dev-guide.md#workflow](dev-guide.md#workflow) → [architecture.md#module-architecture](architecture.md#module-architecture) |
| Create UI component | [components.md](components.md) → [dev-guide.md#components](dev-guide.md#components) |
| Integrate API | [dev-guide.md#api-integration](dev-guide.md#api-integration) → [backend-reference/API_REFERENCE.md](backend-reference/API_REFERENCE.md) |
| Write tests | [dev-guide.md#testing](dev-guide.md#testing) |
| Deploy to production | [deploy.md](deploy.md) |
| Fix an issue | [reference.md#troubleshooting](reference.md#troubleshooting) |
| Submit a PR | [contributing.md#pull-request-process](contributing.md#pull-request-process) |

### Learning Paths

**Frontend Developer (New)**
1. [setup.md](setup.md) — Get the project running
2. [architecture.md](architecture.md) — Understand the system
3. [dev-guide.md](dev-guide.md) — Start coding
4. Pick a [module](modules/) to study

**UI/UX Developer**
1. [components.md](components.md) — Component library
2. [dev-guide.md#components](dev-guide.md#components) — Component guidelines
3. [architecture.md](architecture.md) — Design patterns

**Backend Integration**
1. [dev-guide.md#api-integration](dev-guide.md#api-integration)
2. [backend-reference/README.md](backend-reference/README.md)
3. [modules/](modules/)

---

## 📁 Docs Structure

```text
docs/
├── README.md           # This file — navigation hub
├── setup.md            # Onboarding: quick start, prerequisites, tech stack
├── structure.md        # Source code layout and naming conventions
├── architecture.md     # System architecture, module design, state, routing
├── guidelines.md       # Internal engineering rules and review checklist
├── dev-guide.md        # Day-to-day: workflow, forms, API, testing
├── components.md       # UI component library and design system
├── deploy.md           # Build and deployment guide
├── contributing.md     # Git workflow and PR guidelines
├── reference.md        # Troubleshooting, FAQ, glossary
├── codegen.md          # Code generation rules for AI/automated scaffolding
│
├── modules/            # Feature module docs (11 files)
│   ├── 01_AUTH.md
│   ├── 02_USERS.md
│   ├── 03_ORGANIZATIONS.md
│   ├── 04_TEAMS.md
│   ├── 05_TASKS.md
│   ├── 06_CALENDAR.md
│   ├── 07_MEETINGS.md
│   ├── 08_CHAT.md
│   ├── 09_NOTIFICATIONS.md
│   ├── 10_FILES.md
│   └── 11_AUDITLOG.md
│
└── backend-reference/  # Backend API and business logic
    ├── README.md
    ├── API_REFERENCE.md
    ├── GRAPHQL.md
    ├── DATABASE_ER_DIAGRAM.md
    ├── BACKEND_GUIDE.md
    └── BUSINESS_RULES.md
```

---

## 💬 Getting Help

- **Docs issue?** Open a GitHub issue or submit a PR
- **Dev help:** [reference.md#troubleshooting](reference.md#troubleshooting) or [reference.md#faq](reference.md#faq)
- **Contact:** dev@workhub.com

---

Happy coding.
