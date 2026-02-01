# WorkHub Frontend

Modern web application for WorkHub company management system.

## Tech Stack

- **Framework:** React 18
- **Language:** TypeScript 5
- **Build Tool:** Vite 5
- **Styling:** Tailwind CSS 3
- **State Management:** Zustand + TanStack Query
- **Routing:** React Router v6
- **API Client:** Axios
- **Real-time:** SignalR
- **Forms:** React Hook Form + Zod

## Prerequisites

- Node.js 18+
- npm/pnpm/yarn

## Quick Start

``bash
# Install dependencies
npm install  # or pnpm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
``

## Environment Variables

Copy `.env.example` to `.env.development`:

``bash
VITE_API_BASE_URL=http://localhost:5188
VITE_SIGNALR_HUB_URL=http://localhost:5188
VITE_APP_NAME=WorkHub
VITE_TELEMETRY_URL=
``

## Project Structure

``
src/
??? assets/          # Static assets
??? config/          # Configuration files
??? core/            # Core infrastructure
?   ??? api/         # API client setup
?   ??? auth/        # Authentication
?   ??? hooks/       # Custom hooks
?   ??? utils/       # Utilities
?   ??? types/       # Global types
??? modules/         # Feature modules (11 modules)
?   ??? auth/
?   ??? users/
?   ??? organizations/
?   ??? teams/
?   ??? tasks/
?   ??? calendar/
?   ??? meetings/
?   ??? chat/
?   ??? notifications/
?   ??? files/
?   ??? auditlog/
??? shared/          # Shared components
?   ??? components/
?   ??? constants/
??? router/          # Routing configuration
??? store/           # State management
??? styles/          # Global styles
``

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## Development Workflow

1. Start backend API (http://localhost:5188)
2. Start frontend dev server (`npm run dev`)
3. Open http://localhost:3000
4. Start coding!

## Backend API

- **Base URL:** http://localhost:5188
- **Swagger:** http://localhost:5188/swagger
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

See [CONTRIBUTING.md](./CONTRIBUTING.md) for development guidelines.

## License

Private - All rights reserved
