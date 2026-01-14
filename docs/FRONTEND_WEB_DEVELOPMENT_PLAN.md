# ?? WORKHUB FRONTEND WEB - DEVELOPMENT PLAN

**Date:** January 2026  
**Tech Stack:** React + TypeScript + Vite  
**Backend:** .NET 10 WebAPI (100% Complete)  
**Status:** ?? **PLANNING PHASE**

---

## ?? **PROJECT OVERVIEW**

### **Backend Status** ?
- ? 11 modules complete
- ? 84 REST API endpoints
- ? 2 SignalR hubs (Chat + Notifications)
- ? JWT authentication ready
- ? Production ready

### **Frontend Goal** ??
Build a modern, responsive web application that consumes all backend modules with:
- ?? Clean, professional UI/UX
- ? Fast performance with Vite
- ?? Secure authentication flow
- ?? Real-time chat & notifications
- ?? Responsive design (mobile-first)
- ? Accessible (WCAG 2.1 AA)

---

## ??? **PROJECT STRUCTURE**

```
WorkHub.FE/                              # Frontend repository root
?
??? public/                              # Static assets
?   ??? favicon.ico
?   ??? logo.svg
?   ??? locales/                         # i18n translation files
?       ??? en.json
?       ??? vi.json
?
??? src/
?   ??? main.tsx                         # Application entry point
?   ??? App.tsx                          # Root component
?   ??? vite-env.d.ts                    # Vite type definitions
?   ?
?   ??? assets/                          # Images, fonts, etc.
?   ?   ??? images/
?   ?   ??? icons/
?   ?   ??? fonts/
?   ?
?   ??? config/                          # Application configuration
?   ?   ??? api.config.ts                # API base URLs, timeouts
?   ?   ??? app.config.ts                # App-wide settings
?   ?   ??? routes.config.ts             # Route definitions
?   ?
?   ??? core/                            # Core infrastructure
?   ?   ??? api/                         # API client setup
?   ?   ?   ??? axios.config.ts          # Axios instance + interceptors
?   ?   ?   ??? signalr.config.ts        # SignalR connection setup
?   ?   ?   ??? api-client.ts            # Base API client class
?   ?   ?
?   ?   ??? auth/                        # Authentication infrastructure
?   ?   ?   ??? auth.service.ts          # JWT token management
?   ?   ?   ??? auth.guard.ts            # Route protection
?   ?   ?   ??? auth.context.tsx         # Auth React Context
?   ?   ?
?   ?   ??? hooks/                       # Custom React hooks
?   ?   ?   ??? useAuth.ts               # Authentication hook
?   ?   ?   ??? useApi.ts                # API call hook
?   ?   ?   ??? useWebSocket.ts          # SignalR hook
?   ?   ?   ??? useDebounce.ts           # Utility hooks
?   ?   ?
?   ?   ??? utils/                       # Utility functions
?   ?   ?   ??? date.utils.ts            # Date formatting
?   ?   ?   ??? validation.utils.ts      # Form validation helpers
?   ?   ?   ??? storage.utils.ts         # LocalStorage/SessionStorage
?   ?   ?   ??? error.utils.ts           # Error handling
?   ?   ?
?   ?   ??? types/                       # Global TypeScript types
?   ?       ??? api.types.ts             # API response types
?   ?       ??? auth.types.ts            # Auth types
?   ?       ??? common.types.ts          # Shared types
?   ?
?   ??? modules/                         # Feature modules (11 modules)
?   ?   ?
?   ?   ??? auth/                        # Module 1: Authentication
?   ?   ?   ??? api/
?   ?   ?   ?   ??? auth.api.ts          # Auth API calls
?   ?   ?   ??? components/
?   ?   ?   ?   ??? LoginForm.tsx
?   ?   ?   ?   ??? RegisterForm.tsx
?   ?   ?   ?   ??? ForgotPasswordForm.tsx
?   ?   ?   ?   ??? ResetPasswordForm.tsx
?   ?   ?   ??? pages/
?   ?   ?   ?   ??? LoginPage.tsx
?   ?   ?   ?   ??? RegisterPage.tsx
?   ?   ?   ?   ??? ForgotPasswordPage.tsx
?   ?   ?   ??? hooks/
?   ?   ?   ?   ??? useLogin.ts
?   ?   ?   ??? types/
?   ?   ?   ?   ??? auth.types.ts
?   ?   ?   ??? validators/
?   ?   ?       ??? auth.validators.ts
?   ?   ?
?   ?   ??? users/                       # Module 2: Users
?   ?   ?   ??? api/
?   ?   ?   ?   ??? users.api.ts
?   ?   ?   ??? components/
?   ?   ?   ?   ??? UserProfile.tsx
?   ?   ?   ?   ??? UserAvatar.tsx
?   ?   ?   ?   ??? UserList.tsx
?   ?   ?   ?   ??? UserProfileEdit.tsx
?   ?   ?   ??? pages/
?   ?   ?   ?   ??? ProfilePage.tsx
?   ?   ?   ?   ??? UsersListPage.tsx
?   ?   ?   ??? hooks/
?   ?   ?   ?   ??? useUserProfile.ts
?   ?   ?   ??? types/
?   ?   ?       ??? user.types.ts
?   ?   ?
?   ?   ??? organizations/               # Module 3: Organizations
?   ?   ?   ??? api/
?   ?   ?   ?   ??? organizations.api.ts
?   ?   ?   ??? components/
?   ?   ?   ?   ??? OrganizationCard.tsx
?   ?   ?   ?   ??? OrganizationForm.tsx
?   ?   ?   ?   ??? MemberList.tsx
?   ?   ?   ?   ??? DepartmentTree.tsx
?   ?   ?   ??? pages/
?   ?   ?   ?   ??? OrganizationPage.tsx
?   ?   ?   ?   ??? OrganizationSettingsPage.tsx
?   ?   ?   ??? hooks/
?   ?   ?   ?   ??? useOrganization.ts
?   ?   ?   ??? types/
?   ?   ?       ??? organization.types.ts
?   ?   ?
?   ?   ??? teams/                       # Module 4: Teams
?   ?   ?   ??? api/
?   ?   ?   ?   ??? teams.api.ts
?   ?   ?   ??? components/
?   ?   ?   ?   ??? TeamCard.tsx
?   ?   ?   ?   ??? TeamForm.tsx
?   ?   ?   ?   ??? TeamMemberList.tsx
?   ?   ?   ?   ??? InviteMemberModal.tsx
?   ?   ?   ??? pages/
?   ?   ?   ?   ??? TeamsPage.tsx
?   ?   ?   ?   ??? TeamDetailPage.tsx
?   ?   ?   ??? hooks/
?   ?   ?   ?   ??? useTeam.ts
?   ?   ?   ??? types/
?   ?   ?       ??? team.types.ts
?   ?   ?
?   ?   ??? tasks/                       # Module 5: Tasks
?   ?   ?   ??? api/
?   ?   ?   ?   ??? tasks.api.ts
?   ?   ?   ??? components/
?   ?   ?   ?   ??? TaskCard.tsx
?   ?   ?   ?   ??? TaskForm.tsx
?   ?   ?   ?   ??? TaskList.tsx
?   ?   ?   ?   ??? TaskKanbanBoard.tsx
?   ?   ?   ?   ??? TaskComments.tsx
?   ?   ?   ?   ??? TaskChecklist.tsx
?   ?   ?   ??? pages/
?   ?   ?   ?   ??? TasksPage.tsx
?   ?   ?   ?   ??? TaskDetailPage.tsx
?   ?   ?   ?   ??? MyTasksPage.tsx
?   ?   ?   ??? hooks/
?   ?   ?   ?   ??? useTasks.ts
?   ?   ?   ?   ??? useTaskFilters.ts
?   ?   ?   ??? types/
?   ?   ?       ??? task.types.ts
?   ?   ?
?   ?   ??? calendar/                    # Module 6: Calendar
?   ?   ?   ??? api/
?   ?   ?   ?   ??? calendar.api.ts
?   ?   ?   ??? components/
?   ?   ?   ?   ??? CalendarView.tsx
?   ?   ?   ?   ??? EventForm.tsx
?   ?   ?   ?   ??? EventCard.tsx
?   ?   ?   ?   ??? MonthView.tsx
?   ?   ?   ??? pages/
?   ?   ?   ?   ??? CalendarPage.tsx
?   ?   ?   ??? hooks/
?   ?   ?   ?   ??? useCalendar.ts
?   ?   ?   ??? types/
?   ?   ?       ??? calendar.types.ts
?   ?   ?
?   ?   ??? meetings/                    # Module 7: Meetings
?   ?   ?   ??? api/
?   ?   ?   ?   ??? meetings.api.ts
?   ?   ?   ??? components/
?   ?   ?   ?   ??? MeetingCard.tsx
?   ?   ?   ?   ??? MeetingForm.tsx
?   ?   ?   ?   ??? MeetingAgenda.tsx
?   ?   ?   ?   ??? MeetingMinutes.tsx
?   ?   ?   ?   ??? MeetingParticipants.tsx
?   ?   ?   ??? pages/
?   ?   ?   ?   ??? MeetingsPage.tsx
?   ?   ?   ?   ??? MeetingDetailPage.tsx
?   ?   ?   ??? hooks/
?   ?   ?   ?   ??? useMeeting.ts
?   ?   ?   ??? types/
?   ?   ?       ??? meeting.types.ts
?   ?   ?
?   ?   ??? chat/                        # Module 8: Chat (Real-time)
?   ?   ?   ??? api/
?   ?   ?   ?   ??? chat.api.ts
?   ?   ?   ??? signalr/
?   ?   ?   ?   ??? chat.hub.ts          # SignalR hub connection
?   ?   ?   ??? components/
?   ?   ?   ?   ??? ChatWindow.tsx
?   ?   ?   ?   ??? ChatList.tsx
?   ?   ?   ?   ??? MessageBubble.tsx
?   ?   ?   ?   ??? MessageInput.tsx
?   ?   ?   ?   ??? ChannelList.tsx
?   ?   ?   ??? pages/
?   ?   ?   ?   ??? ChatPage.tsx
?   ?   ?   ??? hooks/
?   ?   ?   ?   ??? useChat.ts
?   ?   ?   ?   ??? useChatHub.ts        # SignalR hook
?   ?   ?   ??? types/
?   ?   ?       ??? chat.types.ts
?   ?   ?
?   ?   ??? notifications/               # Module 9: Notifications (Real-time)
?   ?   ?   ??? api/
?   ?   ?   ?   ??? notifications.api.ts
?   ?   ?   ??? signalr/
?   ?   ?   ?   ??? notifications.hub.ts
?   ?   ?   ??? components/
?   ?   ?   ?   ??? NotificationBell.tsx
?   ?   ?   ?   ??? NotificationDropdown.tsx
?   ?   ?   ?   ??? NotificationItem.tsx
?   ?   ?   ?   ??? NotificationCenter.tsx
?   ?   ?   ??? hooks/
?   ?   ?   ?   ??? useNotifications.ts
?   ?   ?   ??? types/
?   ?   ?       ??? notification.types.ts
?   ?   ?
?   ?   ??? files/                       # Module 10: File Storage
?   ?   ?   ??? api/
?   ?   ?   ?   ??? files.api.ts
?   ?   ?   ??? components/
?   ?   ?   ?   ??? FileUpload.tsx
?   ?   ?   ?   ??? FileList.tsx
?   ?   ?   ?   ??? FilePreview.tsx
?   ?   ?   ?   ??? FileBrowser.tsx
?   ?   ?   ??? hooks/
?   ?   ?   ?   ??? useFileUpload.ts
?   ?   ?   ??? types/
?   ?   ?       ??? file.types.ts
?   ?   ?
?   ?   ??? auditlog/                    # Module 11: Audit Log
?   ?       ??? api/
?   ?       ?   ??? auditlog.api.ts
?   ?       ??? components/
?   ?       ?   ??? AuditLogTable.tsx
?   ?       ?   ??? AuditLogFilters.tsx
?   ?       ?   ??? AuditLogDetail.tsx
?   ?       ??? pages/
?   ?       ?   ??? AuditLogPage.tsx
?   ?       ??? hooks/
?   ?       ?   ??? useAuditLog.ts
?   ?       ??? types/
?   ?           ??? auditlog.types.ts
?   ?
?   ??? shared/                          # Shared/reusable components
?   ?   ??? components/
?   ?   ?   ??? layout/
?   ?   ?   ?   ??? AppLayout.tsx        # Main app layout
?   ?   ?   ?   ??? Sidebar.tsx          # Navigation sidebar
?   ?   ?   ?   ??? Header.tsx           # Top header with user menu
?   ?   ?   ?   ??? Footer.tsx
?   ?   ?   ?   ??? Breadcrumb.tsx
?   ?   ?   ?
?   ?   ?   ??? ui/                      # UI components (or use shadcn/ui)
?   ?   ?   ?   ??? Button.tsx
?   ?   ?   ?   ??? Input.tsx
?   ?   ?   ?   ??? Select.tsx
?   ?   ?   ?   ??? Modal.tsx
?   ?   ?   ?   ??? Card.tsx
?   ?   ?   ?   ??? Table.tsx
?   ?   ?   ?   ??? Tabs.tsx
?   ?   ?   ?   ??? Dropdown.tsx
?   ?   ?   ?   ??? Badge.tsx
?   ?   ?   ?   ??? Avatar.tsx
?   ?   ?   ?   ??? Spinner.tsx
?   ?   ?   ?   ??? Toast.tsx
?   ?   ?   ?   ??? Tooltip.tsx
?   ?   ?   ?
?   ?   ?   ??? forms/
?   ?   ?   ?   ??? FormInput.tsx
?   ?   ?   ?   ??? FormSelect.tsx
?   ?   ?   ?   ??? FormTextarea.tsx
?   ?   ?   ?   ??? FormDatePicker.tsx
?   ?   ?   ?   ??? FormError.tsx
?   ?   ?   ?
?   ?   ?   ??? feedback/
?   ?   ?       ??? Loading.tsx
?   ?   ?       ??? ErrorBoundary.tsx
?   ?   ?       ??? EmptyState.tsx
?   ?   ?       ??? ErrorMessage.tsx
?   ?   ?
?   ?   ??? constants/
?   ?       ??? routes.ts                # Route constants
?   ?       ??? messages.ts              # UI messages
?   ?       ??? enums.ts                 # Shared enums
?   ?
?   ??? router/                          # Routing configuration
?   ?   ??? index.tsx                    # Main router
?   ?   ??? PrivateRoute.tsx             # Protected route wrapper
?   ?   ??? routes.tsx                   # Route definitions
?   ?
?   ??? store/                           # State management (Zustand/Redux)
?   ?   ??? index.ts                     # Store configuration
?   ?   ??? authStore.ts                 # Auth state
?   ?   ??? userStore.ts                 # User state
?   ?   ??? notificationStore.ts         # Notifications state
?   ?   ??? uiStore.ts                   # UI state (theme, sidebar, etc.)
?   ?
?   ??? styles/                          # Global styles
?       ??? global.css                   # Global CSS
?       ??? variables.css                # CSS variables (colors, spacing)
?       ??? tailwind.css                 # Tailwind base (if using)
?       ??? themes/
?           ??? light.css
?           ??? dark.css
?
??? .env.development                     # Development environment variables
??? .env.production                      # Production environment variables
??? .eslintrc.cjs                        # ESLint configuration
??? .prettierrc                          # Prettier configuration
??? tsconfig.json                        # TypeScript configuration
??? tsconfig.node.json                   # TypeScript for Vite config
??? vite.config.ts                       # Vite configuration
??? tailwind.config.js                   # Tailwind CSS configuration
??? postcss.config.js                    # PostCSS configuration
??? package.json                         # Dependencies
??? README.md                            # Project documentation
```

---

## ?? **TECHNOLOGY STACK**

### **Core Technologies**
```json
{
  "framework": "React 18.3+",
  "language": "TypeScript 5.5+",
  "bundler": "Vite 5.4+",
  "package-manager": "npm / yarn / pnpm"
}
```

### **Essential Libraries**

#### **1. Routing & Navigation**
- `react-router-dom` (v6+) - Client-side routing

#### **2. State Management**
- `zustand` (recommended) - Lightweight state management
- OR `@tanstack/react-query` - Server state management
- OR `redux-toolkit` + `react-redux` (if complex state)

#### **3. API & HTTP**
- `axios` - HTTP client
- `@microsoft/signalr` - Real-time WebSocket (SignalR)
- `@tanstack/react-query` - Data fetching & caching

#### **4. Form Handling**
- `react-hook-form` - Form state management
- `zod` - Schema validation (type-safe)

#### **5. UI Component Library** (Choose ONE)

**Option A: shadcn/ui (Recommended)** ?
- Modern, customizable, copy-paste components
- Built on Radix UI primitives
- Full TypeScript support
- No package bloat (you own the code)

```bash
npx shadcn-ui@latest init
```

**Option B: Material-UI (MUI)**
- Comprehensive component library
- Well-documented
- Large ecosystem

```bash
npm install @mui/material @emotion/react @emotion/styled
```

**Option C: Ant Design**
- Enterprise-grade components
- Rich feature set

```bash
npm install antd
```

#### **6. Styling**
- `tailwindcss` - Utility-first CSS framework
- `clsx` / `classnames` - Conditional class names
- `tailwind-merge` - Merge Tailwind classes

#### **7. Date & Time**
- `date-fns` - Modern date utility library
- OR `dayjs` - Lightweight alternative to Moment.js

#### **8. Icons**
- `lucide-react` - Beautiful icon set (recommended with shadcn/ui)
- OR `react-icons` - Popular icon library
- OR `@heroicons/react` - Tailwind's icon set

#### **9. Notifications & Toasts**
- `react-hot-toast` - Simple toast notifications
- OR `sonner` - Modern toast library

#### **10. Charts & Visualization**
- `recharts` - React charting library
- OR `chart.js` + `react-chartjs-2`

#### **11. File Upload**
- `react-dropzone` - Drag & drop file upload

#### **12. Rich Text Editor** (for Meeting Minutes, Task Comments)
- `@tiptap/react` - Modern headless editor
- OR `react-quill` - Quill wrapper

#### **13. Calendar Component**
- `react-big-calendar` - Full-featured calendar
- OR `@fullcalendar/react` - FullCalendar wrapper

#### **14. Internationalization (i18n)**
- `react-i18next` + `i18next` - Translation support

#### **15. Dev Tools**
- `@vitejs/plugin-react` - Vite React plugin
- `eslint` + `@typescript-eslint` - Linting
- `prettier` - Code formatting
- `vite-plugin-svgr` - SVG as React components

---

## ?? **DEVELOPMENT PHASES**

### **PHASE 1: PROJECT SETUP** ?? 4-6 hours

#### **1.1 Initialize Vite Project**
```bash
# Create Vite project
npm create vite@latest workhub-fe -- --template react-ts

cd workhub-fe

# Install dependencies
npm install
```

#### **1.2 Install Core Dependencies**
```bash
# Routing
npm install react-router-dom

# State Management
npm install zustand
npm install @tanstack/react-query

# API & HTTP
npm install axios
npm install @microsoft/signalr

# Forms
npm install react-hook-form zod @hookform/resolvers

# UI (Choose one)
# Option A: shadcn/ui (Recommended)
npx shadcn-ui@latest init
# Follow prompts: TypeScript, Tailwind, etc.

# Styling
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Utilities
npm install clsx tailwind-merge
npm install date-fns
npm install react-hot-toast
npm install lucide-react

# Dev dependencies
npm install -D @types/node
npm install -D eslint @typescript-eslint/eslint-plugin @typescript-eslint/parser
npm install -D prettier eslint-config-prettier
```

#### **1.3 Configure Tailwind CSS**
```javascript
// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#3B82F6',
        secondary: '#10B981',
        // Add your brand colors
      }
    },
  },
  plugins: [],
}
```

#### **1.4 Configure Environment Variables**
```bash
# .env.development
VITE_API_BASE_URL=http://localhost:5188
VITE_SIGNALR_HUB_URL=http://localhost:5188
VITE_APP_NAME=WorkHub
```

```bash
# .env.production
VITE_API_BASE_URL=https://api.workhub.com
VITE_SIGNALR_HUB_URL=https://api.workhub.com
VITE_APP_NAME=WorkHub
```

#### **1.5 Configure TypeScript**
```json
// tsconfig.json - add path aliases
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@/components/*": ["./src/shared/components/*"],
      "@/modules/*": ["./src/modules/*"],
      "@/core/*": ["./src/core/*"],
      "@/assets/*": ["./src/assets/*"]
    }
  }
}
```

```typescript
// vite.config.ts - configure path aliases
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@/components': path.resolve(__dirname, './src/shared/components'),
      '@/modules': path.resolve(__dirname, './src/modules'),
      '@/core': path.resolve(__dirname, './src/core'),
      '@/assets': path.resolve(__dirname, './src/assets'),
    },
  },
})
```

#### **1.6 Setup ESLint & Prettier**
```json
// .eslintrc.cjs
module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
    'prettier'
  ],
  ignorePatterns: ['dist', '.eslintrc.cjs'],
  parser: '@typescript-eslint/parser',
  plugins: ['react-refresh'],
  rules: {
    'react-refresh/only-export-components': [
      'warn',
      { allowConstantExport: true },
    ],
  },
}
```

```json
// .prettierrc
{
  "semi": false,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100
}
```

---

### **PHASE 2: CORE INFRASTRUCTURE** ?? 8-10 hours

#### **2.1 API Client Setup**

**File: `src/core/api/axios.config.ts`**
```typescript
import axios from 'axios'
import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios'

const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - attach JWT token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('access_token')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor - handle 401, refresh token
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // If 401 and not already retried
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        // Attempt token refresh
        const refreshToken = localStorage.getItem('refresh_token')
        const response = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/api/v1/auth/refresh`,
          { refreshToken }
        )

        const { accessToken } = response.data
        localStorage.setItem('access_token', accessToken)

        // Retry original request
        originalRequest.headers.Authorization = `Bearer ${accessToken}`
        return apiClient(originalRequest)
      } catch (refreshError) {
        // Refresh failed - redirect to login
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

export default apiClient
```

#### **2.2 SignalR Setup**

**File: `src/core/api/signalr.config.ts`**
```typescript
import * as signalR from '@microsoft/signalr'

export const createHubConnection = (hubUrl: string): signalR.HubConnection => {
  const connection = new signalR.HubConnectionBuilder()
    .withUrl(`${import.meta.env.VITE_SIGNALR_HUB_URL}${hubUrl}`, {
      accessTokenFactory: () => localStorage.getItem('access_token') || '',
    })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Information)
    .build()

  return connection
}
```

#### **2.3 Authentication Service**

**File: `src/core/auth/auth.service.ts`**
```typescript
import apiClient from '../api/axios.config'

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  refreshToken: string
  userId: string
  email: string
  firstName: string
  lastName: string
}

export interface RegisterRequest {
  email: string
  password: string
  firstName: string
  lastName: string
}

class AuthService {
  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>('/api/v1/auth/login', data)
    return response.data
  }

  async register(data: RegisterRequest): Promise<void> {
    await apiClient.post('/api/v1/auth/register', data)
  }

  async logout(): Promise<void> {
    const refreshToken = localStorage.getItem('refresh_token')
    await apiClient.post('/api/v1/auth/logout', { refreshToken })
    this.clearTokens()
  }

  async refreshToken(refreshToken: string): Promise<string> {
    const response = await apiClient.post<{ accessToken: string }>(
      '/api/v1/auth/refresh',
      { refreshToken }
    )
    return response.data.accessToken
  }

  setTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem('access_token', accessToken)
    localStorage.setItem('refresh_token', refreshToken)
  }

  clearTokens(): void {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
  }

  getAccessToken(): string | null {
    return localStorage.getItem('access_token')
  }

  isAuthenticated(): boolean {
    return !!this.getAccessToken()
  }
}

export default new AuthService()
```

#### **2.4 Auth Context (React Context)**

**File: `src/core/auth/auth.context.tsx`**
```typescript
import React, { createContext, useContext, useState, useEffect } from 'react'
import authService, { LoginRequest, LoginResponse } from './auth.service'

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (data: LoginRequest) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if user is already logged in
    const initAuth = () => {
      if (authService.isAuthenticated()) {
        // TODO: Fetch user profile from /api/v1/users/me
        // For now, parse from token or fetch
        setUser({
          id: 'temp-id',
          email: 'user@example.com',
          firstName: 'User',
          lastName: 'Name',
        })
      }
      setIsLoading(false)
    }

    initAuth()
  }, [])

  const login = async (data: LoginRequest) => {
    const response: LoginResponse = await authService.login(data)
    authService.setTokens(response.accessToken, response.refreshToken)
    setUser({
      id: response.userId,
      email: response.email,
      firstName: response.firstName,
      lastName: response.lastName,
    })
  }

  const logout = async () => {
    await authService.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
```

#### **2.5 Route Protection**

**File: `src/router/PrivateRoute.tsx`**
```typescript
import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '@/core/auth/auth.context'

interface PrivateRouteProps {
  children: React.ReactNode
}

export const PrivateRoute: React.FC<PrivateRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return <div>Loading...</div> // Or a proper loading component
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}
```

#### **2.6 Router Setup**

**File: `src/router/index.tsx`**
```typescript
import { createBrowserRouter } from 'react-router-dom'
import { PrivateRoute } from './PrivateRoute'
import AppLayout from '@/shared/components/layout/AppLayout'

// Auth pages
import LoginPage from '@/modules/auth/pages/LoginPage'
import RegisterPage from '@/modules/auth/pages/RegisterPage'

// Module pages (import as you build them)
import DashboardPage from '@/modules/dashboard/pages/DashboardPage'
import ProfilePage from '@/modules/users/pages/ProfilePage'
// ... more imports

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/',
    element: (
      <PrivateRoute>
        <AppLayout />
      </PrivateRoute>
    ),
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: 'profile',
        element: <ProfilePage />,
      },
      // ... more routes
    ],
  },
])
```

---

### **PHASE 3: SHARED COMPONENTS** ?? 6-8 hours

Build reusable UI components using shadcn/ui or your chosen library.

**Example Components to Create:**

1. **Layout Components**
   - `AppLayout.tsx` - Main layout with sidebar + header
   - `Sidebar.tsx` - Navigation sidebar
   - `Header.tsx` - Top header with user menu & notifications

2. **UI Components** (if not using shadcn/ui)
   - `Button.tsx`
   - `Input.tsx`
   - `Card.tsx`
   - `Modal.tsx`
   - `Table.tsx`
   - `Avatar.tsx`
   - `Badge.tsx`
   - `Spinner.tsx`

3. **Form Components**
   - `FormInput.tsx` - Input with react-hook-form integration
   - `FormSelect.tsx`
   - `FormTextarea.tsx`

---

### **PHASE 4: MODULE DEVELOPMENT** ?? 40-60 hours

Develop each module in priority order:

#### **Priority 1: Essential Modules** (Week 1)
1. ? **Auth Module** - Login, Register, Password Reset
2. ? **Users Module** - Profile management
3. ? **Dashboard** - Home page with overview

#### **Priority 2: Core Business Modules** (Week 2)
4. ? **Organizations Module**
5. ? **Teams Module**
6. ? **Tasks Module** (most complex)

#### **Priority 3: Supporting Modules** (Week 3)
7. ? **Calendar Module**
8. ? **Meetings Module**
9. ? **Notifications Module** (SignalR)

#### **Priority 4: Advanced Modules** (Week 4)
10. ? **Chat Module** (SignalR)
11. ? **File Storage Module**
12. ? **Audit Log Module**

---

### **PHASE 5: REAL-TIME FEATURES** ?? 8-10 hours

#### **5.1 Chat Module (SignalR)**

**File: `src/modules/chat/hooks/useChatHub.ts`**
```typescript
import { useEffect, useState } from 'react'
import { HubConnection } from '@microsoft/signalr'
import { createHubConnection } from '@/core/api/signalr.config'

export interface ChatMessage {
  id: string
  senderId: string
  senderName: string
  content: string
  timestamp: string
}

export const useChatHub = (channelId: string) => {
  const [connection, setConnection] = useState<HubConnection | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])

  useEffect(() => {
    const conn = createHubConnection('/hubs/chat')

    conn.on('ReceiveMessage', (message: ChatMessage) => {
      setMessages((prev) => [...prev, message])
    })

    conn.start()
      .then(() => {
        console.log('Connected to Chat Hub')
        conn.invoke('JoinChannel', channelId)
      })
      .catch((err) => console.error('SignalR Connection Error:', err))

    setConnection(conn)

    return () => {
      conn.stop()
    }
  }, [channelId])

  const sendMessage = async (content: string) => {
    if (connection) {
      await connection.invoke('SendMessage', channelId, content)
    }
  }

  return { messages, sendMessage }
}
```

#### **5.2 Notifications Module (SignalR)**

**File: `src/modules/notifications/hooks/useNotifications.ts`**
```typescript
import { useEffect, useState } from 'react'
import { HubConnection } from '@microsoft/signalr'
import { createHubConnection } from '@/core/api/signalr.config'

export interface Notification {
  id: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'error'
  createdAt: string
  isRead: boolean
}

export const useNotifications = () => {
  const [connection, setConnection] = useState<HubConnection | null>(null)
  const [notifications, setNotifications] = useState<Notification[]>([])

  useEffect(() => {
    const conn = createHubConnection('/hubs/notifications')

    conn.on('ReceiveNotification', (notification: Notification) => {
      setNotifications((prev) => [notification, ...prev])
    })

    conn.start()
      .then(() => console.log('Connected to Notifications Hub'))
      .catch((err) => console.error('SignalR Connection Error:', err))

    setConnection(conn)

    return () => {
      conn.stop()
    }
  }, [])

  const markAsRead = (id: string) => {
    // Call API to mark as read
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    )
  }

  return { notifications, markAsRead }
}
```

---

### **PHASE 6: TESTING & OPTIMIZATION** ?? 6-8 hours

#### **6.1 Unit Testing** (Optional for MVP)
- `vitest` - Vite-native testing framework
- `@testing-library/react` - React component testing

```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom
```

#### **6.2 E2E Testing** (Optional for MVP)
- `playwright` - End-to-end testing

```bash
npm install -D @playwright/test
```

#### **6.3 Performance Optimization**
- Lazy loading routes with `React.lazy()`
- Code splitting
- Image optimization
- Memoization (`useMemo`, `useCallback`)

#### **6.4 Accessibility (A11y)**
- ARIA labels
- Keyboard navigation
- Screen reader support
- Color contrast checking

---

### **PHASE 7: DEPLOYMENT** ?? 4-6 hours

#### **7.1 Build for Production**
```bash
npm run build
```

#### **7.2 Preview Production Build**
```bash
npm run preview
```

#### **7.3 Deploy Options**

**Option A: Vercel** (Recommended for Vite)
```bash
npm install -g vercel
vercel
```

**Option B: Netlify**
```bash
npm install -g netlify-cli
netlify deploy --prod
```

**Option C: Azure Static Web Apps**
- Use GitHub Actions for CI/CD

**Option D: Docker + Nginx**
```dockerfile
# Dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

---

## ?? **DEVELOPMENT CHECKLIST**

### **Week 1: Setup & Core** ?
- [ ] Initialize Vite project with React + TypeScript
- [ ] Install all dependencies
- [ ] Configure Tailwind CSS
- [ ] Setup environment variables
- [ ] Configure path aliases
- [ ] Setup ESLint & Prettier
- [ ] Create folder structure
- [ ] Setup Axios with interceptors
- [ ] Setup SignalR connection utility
- [ ] Create Auth service
- [ ] Create Auth context & hook
- [ ] Setup React Router with protected routes
- [ ] Build app layout (Header + Sidebar + Footer)
- [ ] Build shared UI components (Button, Input, Card, etc.)
- [ ] **Module 1: Auth** - Login, Register, Logout
- [ ] **Module 2: Users** - Profile page

### **Week 2: Core Business Logic** ?
- [ ] **Module 3: Organizations** - CRUD, members
- [ ] **Module 4: Teams** - CRUD, team members, invites
- [ ] **Module 5: Tasks** - CRUD, kanban board, comments, checklist
- [ ] Create Dashboard page with overview widgets

### **Week 3: Supporting Features** ?
- [ ] **Module 6: Calendar** - Events, calendar view
- [ ] **Module 7: Meetings** - CRUD, agenda, minutes
- [ ] **Module 9: Notifications** - Bell icon, dropdown, SignalR

### **Week 4: Advanced Features** ?
- [ ] **Module 8: Chat** - Real-time messaging, channels, SignalR
- [ ] **Module 10: File Storage** - Upload, download, preview
- [ ] **Module 11: Audit Log** - View logs, filters

### **Week 5: Polish & Deploy** ?
- [ ] Implement responsive design (mobile-first)
- [ ] Add loading states & error handling
- [ ] Add toast notifications
- [ ] Implement dark mode (optional)
- [ ] Internationalization (i18n) - EN/VI (optional)
- [ ] Performance optimization (code splitting, lazy loading)
- [ ] Accessibility improvements
- [ ] Final testing (manual + automated)
- [ ] Build for production
- [ ] Deploy to hosting platform

---

## ?? **UI/UX GUIDELINES**

### **Design Principles**
1. ? **Consistency** - Same UI patterns across modules
2. ? **Simplicity** - Clean, uncluttered interfaces
3. ? **Feedback** - Loading states, success/error messages
4. ? **Accessibility** - WCAG 2.1 AA compliance
5. ? **Responsiveness** - Mobile-first approach

### **Color Palette** (Example)
```css
:root {
  --primary: #3B82F6;        /* Blue */
  --secondary: #10B981;      /* Green */
  --accent: #F59E0B;         /* Amber */
  --danger: #EF4444;         /* Red */
  --warning: #F59E0B;        /* Orange */
  --success: #10B981;        /* Green */
  --info: #3B82F6;           /* Blue */
  
  --bg-primary: #FFFFFF;
  --bg-secondary: #F9FAFB;
  --text-primary: #111827;
  --text-secondary: #6B7280;
  --border: #E5E7EB;
}
```

### **Typography**
- **Headings:** Inter / Poppins / Montserrat
- **Body:** Inter / Roboto / Open Sans
- **Monospace:** Fira Code / JetBrains Mono

---

## ?? **QUICK START COMMANDS**

```bash
# 1. Create project
npm create vite@latest workhub-fe -- --template react-ts
cd workhub-fe

# 2. Install dependencies (copy full list from Phase 1)
npm install react-router-dom zustand @tanstack/react-query axios ...

# 3. Initialize Tailwind + shadcn/ui
npx shadcn-ui@latest init

# 4. Run development server
npm run dev

# 5. Build for production
npm run build

# 6. Preview production build
npm run preview
```

---

## ?? **DOCUMENTATION TO CREATE**

1. **README.md** - Project overview, setup instructions
2. **CONTRIBUTING.md** - Contribution guidelines
3. **API_INTEGRATION.md** - How to call backend APIs
4. **COMPONENT_LIBRARY.md** - Shared component usage
5. **DEPLOYMENT.md** - Deployment instructions
6. **TESTING.md** - Testing guidelines

---

## ?? **COMMON PITFALLS TO AVOID**

1. ? **Over-engineering** - Keep it simple for MVP
2. ? **Ignoring TypeScript** - Use proper types, avoid `any`
3. ? **No error handling** - Always handle API errors
4. ? **Poor state management** - Use proper state solution
5. ? **Not testing** - At least manual testing for critical flows
6. ? **Hardcoding values** - Use environment variables
7. ? **Ignoring accessibility** - Think of all users
8. ? **No loading states** - Always show feedback to users

---

## ?? **ESTIMATED TIMELINE**

| Phase | Duration | Deliverable |
|-------|----------|-------------|
| Phase 1: Setup | 4-6 hours | Project initialized, configured |
| Phase 2: Core Infrastructure | 8-10 hours | API client, Auth, Routing ready |
| Phase 3: Shared Components | 6-8 hours | Reusable UI components |
| Phase 4: Module Development | 40-60 hours | All 11 modules functional |
| Phase 5: Real-time Features | 8-10 hours | Chat & Notifications working |
| Phase 6: Testing & Optimization | 6-8 hours | Optimized, tested |
| Phase 7: Deployment | 4-6 hours | Deployed to production |
| **TOTAL** | **76-108 hours** | **Complete web app** |

**Estimated Calendar Time:**
- Full-time (8 hours/day): ~2-3 weeks
- Part-time (4 hours/day): ~4-6 weeks
- Weekend only: ~2-3 months

---

## ? **SUCCESS CRITERIA**

### **MVP Completion**
- ? All 11 backend modules have corresponding frontend
- ? Users can register, login, logout
- ? Users can create organizations, teams, tasks
- ? Real-time chat works
- ? Real-time notifications work
- ? File upload/download works
- ? Calendar & meetings functional
- ? Responsive design (desktop + mobile)
- ? No critical bugs
- ? Deployed to production

---

## ?? **USEFUL RESOURCES**

### **Documentation**
- [React Docs](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Guide](https://vitejs.dev/guide/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [shadcn/ui Docs](https://ui.shadcn.com)
- [React Router Docs](https://reactrouter.com)
- [TanStack Query Docs](https://tanstack.com/query)

### **Tutorials**
- [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/)
- [Tailwind CSS Tutorial](https://www.youtube.com/watch?v=pfaSUYaSgRo)

### **Tools**
- [VS Code](https://code.visualstudio.com) - IDE
- [React DevTools](https://react.dev/learn/react-developer-tools) - Browser extension
- [Figma](https://figma.com) - Design tool (optional)

---

## ?? **NEXT STEPS**

**Ready to start?** Hãy ch?n m?t trong các options sau:

### **Option 1: Full Setup Script** ??
Tôi có th? t?o m?t script t? ??ng ??:
- Kh?i t?o Vite project
- Install t?t c? dependencies
- T?o folder structure
- Setup configuration files
- T?o core infrastructure files

### **Option 2: Step-by-Step Guide** ??
Tôi s? h??ng d?n t?ng b??c m?t:
- B?t ??u v?i Phase 1: Project Setup
- Sau ?ó Phase 2: Core Infrastructure
- Ti?p t?c v?i t?ng module

### **Option 3: Module-by-Module** ??
Ch?n module mu?n b?t ??u tr??c (recommend: Auth ? Users ? Tasks)

---

**B?n mu?n b?t ??u v?i option nào?** ??
