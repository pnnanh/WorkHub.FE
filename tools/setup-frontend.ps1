# ============================================================================
# WORKHUB FRONTEND - AUTOMATED SETUP SCRIPT
# ============================================================================
# Description: Automatically setup React + TypeScript + Vite frontend project
# Usage: .\scripts\setup-frontend.ps1
# Requirements: Node.js 18+, npm/pnpm/yarn
# ============================================================================

$ErrorActionPreference = "Stop"

# ============================================================================
# CONFIGURATION
# ============================================================================

$ProjectName = "WorkHub.FE"
$BackendDir = $PSScriptRoot | Split-Path -Parent
$FrontendDir = Join-Path (Split-Path $BackendDir -Parent) $ProjectName

$Colors = @{
    Success = "Green"
    Info    = "Cyan"
    Warning = "Yellow"
    Error   = "Red"
    Header  = "Magenta"
}

# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

function Write-Step {
    param([string]$Message)
    Write-Host "`n? $Message" -ForegroundColor $Colors.Info
}

function Write-Success {
    param([string]$Message)
    Write-Host "? $Message" -ForegroundColor $Colors.Success
}

function Write-Header {
    param([string]$Message)
    Write-Host "`n???????????????????????????????????????????????????????????????" -ForegroundColor $Colors.Header
    Write-Host "  $Message" -ForegroundColor $Colors.Header
    Write-Host "???????????????????????????????????????????????????????????????" -ForegroundColor $Colors.Header
}

function Write-Warning {
    param([string]$Message)
    Write-Host "? $Message" -ForegroundColor $Colors.Warning
}

function Write-ErrorMsg {
    param([string]$Message)
    Write-Host "? $Message" -ForegroundColor $Colors.Error
}

function Test-Command {
    param([string]$Command)
    try {
        Get-Command $Command -ErrorAction Stop | Out-Null
        return $true
    }
    catch {
        return $false
    }
}

# ============================================================================
# STEP 1: CHECK PREREQUISITES
# ============================================================================

function Test-Prerequisites {
    Write-Header "STEP 1: Checking Prerequisites"
    
    $allGood = $true
    
    # Check Node.js
    Write-Step "Checking Node.js..."
    if (Test-Command "node") {
        $nodeVersion = node --version
        Write-Success "Node.js found: $nodeVersion"
        
        # Check version (should be 18+)
        $versionNumber = [int]($nodeVersion -replace 'v(\d+)\..*', '$1')
        if ($versionNumber -lt 18) {
            Write-Warning "Node.js version 18+ recommended (current: $nodeVersion)"
        }
    }
    else {
        Write-ErrorMsg "Node.js not found! Please install from https://nodejs.org"
        $allGood = $false
    }
    
    # Check npm
    Write-Step "Checking npm..."
    if (Test-Command "npm") {
        $npmVersion = npm --version
        Write-Success "npm found: v$npmVersion"
    }
    else {
        Write-ErrorMsg "npm not found!"
        $allGood = $false
    }
    
    # Check for pnpm (optional but recommended)
    Write-Step "Checking pnpm (optional)..."
    if (Test-Command "pnpm") {
        $pnpmVersion = pnpm --version
        Write-Success "pnpm found: v$pnpmVersion (will use pnpm)"
        $script:PackageManager = "pnpm"
    }
    else {
        Write-Warning "pnpm not found, using npm (install pnpm for faster builds: npm i -g pnpm)"
        $script:PackageManager = "npm"
    }
    
    # Check Git
    Write-Step "Checking Git..."
    if (Test-Command "git") {
        $gitVersion = git --version
        Write-Success "Git found: $gitVersion"
    }
    else {
        Write-Warning "Git not found (optional)"
    }
    
    if (-not $allGood) {
        throw "Prerequisites check failed! Please install missing tools."
    }
    
    Write-Success "All prerequisites satisfied!"
}

# ============================================================================
# STEP 2: CREATE VITE PROJECT
# ============================================================================

function New-ViteProject {
    Write-Header "STEP 2: Creating Vite + React + TypeScript Project"
    
    Write-Step "Project will be created at: $FrontendDir"
    
    if (Test-Path $FrontendDir) {
        Write-Warning "Directory already exists: $FrontendDir"
        $response = Read-Host "Delete and recreate? (y/N)"
        if ($response -eq "y" -or $response -eq "Y") {
            Write-Step "Removing existing directory..."
            Remove-Item -Path $FrontendDir -Recurse -Force
            Write-Success "Directory removed"
        }
        else {
            Write-Warning "Setup cancelled by user"
            exit 0
        }
    }
    
    Write-Step "Creating Vite project with React + TypeScript template..."
    
    # Create project using npm create vite
    $parentDir = Split-Path $FrontendDir -Parent
    Push-Location $parentDir
    
    try {
        npm create vite@latest $ProjectName -- --template react-ts
        Write-Success "Vite project created successfully!"
    }
    catch {
        Write-ErrorMsg "Failed to create Vite project: $_"
        throw
    }
    finally {
        Pop-Location
    }
}

# ============================================================================
# STEP 3: INSTALL DEPENDENCIES
# ============================================================================

function Install-Dependencies {
    Write-Header "STEP 3: Installing Dependencies"
    
    Push-Location $FrontendDir
    
    try {
        # Install base dependencies first
        Write-Step "Installing base dependencies..."
        if ($PackageManager -eq "pnpm") {
            pnpm install
        }
        else {
            npm install
        }
        Write-Success "Base dependencies installed"
        
        # Install routing
        Write-Step "Installing routing (react-router-dom)..."
        & $PackageManager add react-router-dom
        
        # Install state management
        Write-Step "Installing state management (zustand, @tanstack/react-query)..."
        & $PackageManager add zustand @tanstack/react-query
        
        # Install API & HTTP
        Write-Step "Installing API libraries (axios, @microsoft/signalr)..."
        & $PackageManager add axios "@microsoft/signalr"
        
        # Install form handling
        Write-Step "Installing form libraries (react-hook-form, zod)..."
        & $PackageManager add react-hook-form zod "@hookform/resolvers"
        
        # Install utilities
        Write-Step "Installing utilities (clsx, tailwind-merge, date-fns)..."
        & $PackageManager add clsx tailwind-merge date-fns
        
        # Install UI libraries
        Write-Step "Installing UI libraries (lucide-react, react-hot-toast)..."
        & $PackageManager add lucide-react react-hot-toast
        
        # Install dev dependencies
        Write-Step "Installing dev dependencies..."
        & $PackageManager add -D tailwindcss postcss autoprefixer
        & $PackageManager add -D "@types/node"
        & $PackageManager add -D eslint "@typescript-eslint/eslint-plugin" "@typescript-eslint/parser"
        & $PackageManager add -D prettier eslint-config-prettier
        
        Write-Success "All dependencies installed successfully!"
    }
    catch {
        Write-ErrorMsg "Failed to install dependencies: $_"
        throw
    }
    finally {
        Pop-Location
    }
}

# ============================================================================
# STEP 4: INITIALIZE TAILWIND CSS
# ============================================================================

function Initialize-Tailwind {
    Write-Header "STEP 4: Initializing Tailwind CSS"
    
    Push-Location $FrontendDir
    
    try {
        Write-Step "Generating Tailwind configuration..."
        npx tailwindcss init -p
        Write-Success "Tailwind initialized"
    }
    catch {
        Write-ErrorMsg "Failed to initialize Tailwind: $_"
        throw
    }
    finally {
        Pop-Location
    }
}

# ============================================================================
# STEP 5: CREATE FOLDER STRUCTURE
# ============================================================================

function New-FolderStructure {
    Write-Header "STEP 5: Creating Folder Structure"
    
    $folders = @(
        "src/assets/images",
        "src/assets/icons",
        "src/assets/fonts",
        "src/config",
        "src/core/api",
        "src/core/auth",
        "src/core/hooks",
        "src/core/utils",
        "src/core/types",
        "src/modules/auth/api",
        "src/modules/auth/components",
        "src/modules/auth/pages",
        "src/modules/auth/hooks",
        "src/modules/auth/types",
        "src/modules/auth/validators",
        "src/modules/users/api",
        "src/modules/users/components",
        "src/modules/users/pages",
        "src/modules/users/hooks",
        "src/modules/users/types",
        "src/modules/organizations/api",
        "src/modules/organizations/components",
        "src/modules/organizations/pages",
        "src/modules/organizations/hooks",
        "src/modules/organizations/types",
        "src/modules/teams/api",
        "src/modules/teams/components",
        "src/modules/teams/pages",
        "src/modules/teams/hooks",
        "src/modules/teams/types",
        "src/modules/tasks/api",
        "src/modules/tasks/components",
        "src/modules/tasks/pages",
        "src/modules/tasks/hooks",
        "src/modules/tasks/types",
        "src/modules/calendar/api",
        "src/modules/calendar/components",
        "src/modules/calendar/pages",
        "src/modules/calendar/hooks",
        "src/modules/calendar/types",
        "src/modules/meetings/api",
        "src/modules/meetings/components",
        "src/modules/meetings/pages",
        "src/modules/meetings/hooks",
        "src/modules/meetings/types",
        "src/modules/chat/api",
        "src/modules/chat/signalr",
        "src/modules/chat/components",
        "src/modules/chat/pages",
        "src/modules/chat/hooks",
        "src/modules/chat/types",
        "src/modules/notifications/api",
        "src/modules/notifications/signalr",
        "src/modules/notifications/components",
        "src/modules/notifications/hooks",
        "src/modules/notifications/types",
        "src/modules/files-storage/api",
        "src/modules/files-storage/components",
        "src/modules/files-storage/hooks",
        "src/modules/files-storage/types",
        "src/modules/auditlog/api",
        "src/modules/auditlog/components",
        "src/modules/auditlog/pages",
        "src/modules/auditlog/hooks",
        "src/modules/auditlog/types",
        "src/shared/components/layout",
        "src/shared/components/ui",
        "src/shared/components/forms",
        "src/shared/components/feedback",
        "src/shared/constants",
        "src/router",
        "src/store",
        "src/styles/themes",
        "public/locales"
    )
    
    Write-Step "Creating folder structure..."
    foreach ($folder in $folders) {
        $path = Join-Path $FrontendDir $folder
        if (-not (Test-Path $path)) {
            New-Item -ItemType Directory -Path $path -Force | Out-Null
        }
    }
    
    Write-Success "Folder structure created ($($folders.Count) folders)"
}

# ============================================================================
# STEP 6: CREATE CONFIGURATION FILES
# ============================================================================

function New-ConfigurationFiles {
    Write-Header "STEP 6: Creating Configuration Files"
    
    # Tailwind Config
    Write-Step "Creating tailwind.config.js..."
    $tailwindConfig = @"
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        secondary: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
        },
      },
    },
  },
  plugins: [],
}
"@
    Set-Content -Path (Join-Path $FrontendDir "tailwind.config.js") -Value $tailwindConfig
    
    # Vite Config with path aliases
    Write-Step "Creating vite.config.ts..."
    $viteConfig = @"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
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
  server: {
    port: 3000,
    open: true,
  },
})
"@
    Set-Content -Path (Join-Path $FrontendDir "vite.config.ts") -Value $viteConfig
    
    # TypeScript Config
    Write-Step "Updating tsconfig.json..."
    $tsConfig = @"
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,

    /* Path Aliases */
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@/components/*": ["./src/shared/components/*"],
      "@/modules/*": ["./src/modules/*"],
      "@/core/*": ["./src/core/*"],
      "@/assets/*": ["./src/assets/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
"@
    Set-Content -Path (Join-Path $FrontendDir "tsconfig.json") -Value $tsConfig
    
    # ESLint Config
    Write-Step "Creating .eslintrc.cjs..."
    $eslintConfig = @"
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
    '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
  },
}
"@
    Set-Content -Path (Join-Path $FrontendDir ".eslintrc.cjs") -Value $eslintConfig
    
    # Prettier Config
    Write-Step "Creating .prettierrc..."
    $prettierConfig = @"
{
  "semi": false,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100,
  "arrowParens": "always"
}
"@
    Set-Content -Path (Join-Path $FrontendDir ".prettierrc") -Value $prettierConfig
    
    # Environment Variables
    Write-Step "Creating .env files..."
    
    $envDevelopment = @"
VITE_API_BASE_URL=http://localhost:5188
VITE_SIGNALR_HUB_URL=http://localhost:5188
VITE_APP_NAME=WorkHub
VITE_APP_VERSION=1.0.0
"@
    Set-Content -Path (Join-Path $FrontendDir ".env.development") -Value $envDevelopment
    
    $envProduction = @"
VITE_API_BASE_URL=https://api.workhub.com
VITE_SIGNALR_HUB_URL=https://api.workhub.com
VITE_APP_NAME=WorkHub
VITE_APP_VERSION=1.0.0
"@
    Set-Content -Path (Join-Path $FrontendDir ".env.production") -Value $envProduction
    
    $envExample = @"
VITE_API_BASE_URL=http://localhost:5188
VITE_SIGNALR_HUB_URL=http://localhost:5188
VITE_APP_NAME=WorkHub
VITE_APP_VERSION=1.0.0
"@
    Set-Content -Path (Join-Path $FrontendDir ".env.example") -Value $envExample
    
    Write-Success "Configuration files created"
}

# ============================================================================
# STEP 7: CREATE CORE FILES
# ============================================================================

function New-CoreFiles {
    Write-Header "STEP 7: Creating Core Infrastructure Files"
    
    # API Config
    Write-Step "Creating API configuration..."
    $apiConfig = @"
export const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_BASE_URL,
  signalrURL: import.meta.env.VITE_SIGNALR_HUB_URL,
  timeout: 30000,
}

export const API_ENDPOINTS = {
  auth: {
    register: '/api/v1/auth/register',
    login: '/api/v1/auth/login',
    refresh: '/api/v1/auth/refresh',
    logout: '/api/v1/auth/logout',
    verifyEmail: '/api/v1/auth/verify-email',
    changePassword: '/api/v1/auth/change-password',
    forgotPassword: '/api/v1/auth/forgot-password',
    resetPassword: '/api/v1/auth/reset-password',
  },
  users: {
    profile: (id: string) => ``/api/v1/users/`${id}``,
    updateProfile: (id: string) => ``/api/v1/users/`${id}`/profile``,
    deactivate: (id: string) => ``/api/v1/users/`${id}``,
    activate: (id: string) => ``/api/v1/users/`${id}`/activate``,
    list: '/api/v1/users',
  },
  organizations: {
    create: '/api/v1/organizations',
    update: (id: string) => ``/api/v1/organizations/`${id}``,
    get: (id: string) => ``/api/v1/organizations/`${id}``,
    list: '/api/v1/organizations',
    addMember: (id: string) => ``/api/v1/organizations/`${id}`/members``,
    removeMember: (id: string, userId: string) => 
      ``/api/v1/organizations/`${id}`/members/`${userId}``,
    updateRole: (id: string, userId: string) => 
      ``/api/v1/organizations/`${id}`/members/`${userId}`/role``,
  },
  // Add more endpoints as needed
}
"@
    Set-Content -Path (Join-Path $FrontendDir "src/config/api.config.ts") -Value $apiConfig
    
    # Axios Config
    Write-Step "Creating Axios configuration..."
    $axiosConfig = @"
import axios from 'axios'
import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import { API_CONFIG } from '@/config/api.config'

const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - attach JWT token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('access_token')
    if (token && config.headers) {
      config.headers.Authorization = ``Bearer `${token}``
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

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = localStorage.getItem('refresh_token')
        if (!refreshToken) throw new Error('No refresh token')

        const response = await axios.post(
          ``${API_CONFIG.baseURL}/api/v1/auth/refresh``,
          { refreshToken }
        )

        const { accessToken } = response.data
        localStorage.setItem('access_token', accessToken)

        originalRequest.headers.Authorization = ``Bearer `${accessToken}``
        return apiClient(originalRequest)
      } catch (refreshError) {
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
"@
    Set-Content -Path (Join-Path $FrontendDir "src/core/api/axios.config.ts") -Value $axiosConfig
    
    # SignalR Config
    Write-Step "Creating SignalR configuration..."
    $signalrConfig = @"
import * as signalR from '@microsoft/signalr'
import { API_CONFIG } from '@/config/api.config'

export const createHubConnection = (hubPath: string): signalR.HubConnection => {
  const connection = new signalR.HubConnectionBuilder()
    .withUrl(``${API_CONFIG.signalrURL}`${hubPath}``, {
      accessTokenFactory: () => localStorage.getItem('access_token') || '',
    })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Information)
    .build()

  return connection
}

export const HubPaths = {
  chat: '/hubs/chat',
  notifications: '/hubs/notifications',
}
"@
    Set-Content -Path (Join-Path $FrontendDir "src/core/api/signalr.config.ts") -Value $signalrConfig
    
    # Auth Service
    Write-Step "Creating Auth service..."
    $authService = @"
import apiClient from '../api/axios.config'
import { API_ENDPOINTS } from '@/config/api.config'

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
    const response = await apiClient.post<LoginResponse>(API_ENDPOINTS.auth.login, data)
    return response.data
  }

  async register(data: RegisterRequest): Promise<void> {
    await apiClient.post(API_ENDPOINTS.auth.register, data)
  }

  async logout(): Promise<void> {
    const refreshToken = localStorage.getItem('refresh_token')
    await apiClient.post(API_ENDPOINTS.auth.logout, { refreshToken })
    this.clearTokens()
  }

  async refreshToken(refreshToken: string): Promise<string> {
    const response = await apiClient.post<{ accessToken: string }>(
      API_ENDPOINTS.auth.refresh,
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
"@
    Set-Content -Path (Join-Path $FrontendDir "src/core/auth/auth.service.ts") -Value $authService
    
    # Global Styles
    Write-Step "Creating global styles..."
    $globalStyles = @"
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  font-family: Inter, system-ui, Avenir, Helvetica, Arial, sans-serif;
  line-height: 1.5;
  font-weight: 400;

  color-scheme: light dark;
  color: rgba(255, 255, 255, 0.87);
  background-color: #242424;

  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
"@
    Set-Content -Path (Join-Path $FrontendDir "src/styles/global.css") -Value $globalStyles
    
    # Update main.tsx to import global styles
    Write-Step "Updating main.tsx..."
    $mainTsx = @"
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './styles/global.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
"@
    Set-Content -Path (Join-Path $FrontendDir "src/main.tsx") -Value $mainTsx
    
    Write-Success "Core infrastructure files created"
}

# ============================================================================
# STEP 8: CREATE README
# ============================================================================

function New-ReadmeFile {
    Write-Header "STEP 8: Creating README"
    
    $readme = @"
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

````bash
# Install dependencies
npm install  # or pnpm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
````

## Environment Variables

Copy ``.env.example`` to ``.env.development``:

````bash
VITE_API_BASE_URL=http://localhost:5188
VITE_SIGNALR_HUB_URL=http://localhost:5188
VITE_APP_NAME=WorkHub
````

## Project Structure

````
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
````

## Available Scripts

- ``npm run dev`` - Start development server
- ``npm run build`` - Build for production
- ``npm run preview`` - Preview production build
- ``npm run lint`` - Run ESLint
- ``npm run format`` - Format code with Prettier

## Development Workflow

1. Start backend API (http://localhost:5188)
2. Start frontend dev server (``npm run dev``)
3. Open http://localhost:3000
4. Start coding! ??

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
"@
    Set-Content -Path (Join-Path $FrontendDir "README.md") -Value $readme
    Write-Success "README created"
}

# ============================================================================
# STEP 9: CREATE GITIGNORE
# ============================================================================

function New-GitignoreFile {
    Write-Step "Creating .gitignore..."
    
    $gitignore = @"
# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

node_modules
dist
dist-ssr
*.local

# Editor directories and files
.vscode/*
!.vscode/extensions.json
.idea
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?

# Environment files
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Build output
build
out
.next

# Testing
coverage
.nyc_output

# Misc
.cache
.parcel-cache
.eslintcache
"@
    Set-Content -Path (Join-Path $FrontendDir ".gitignore") -Value $gitignore
    Write-Success ".gitignore created"
}

# ============================================================================
# MAIN EXECUTION
# ============================================================================

function Start-Setup {
    Write-Host ""
    Write-Host "??????????????????????????????????????????????????????????????????" -ForegroundColor Magenta
    Write-Host "?                                                                ?" -ForegroundColor Magenta
    Write-Host "?        WORKHUB FRONTEND - AUTOMATED SETUP SCRIPT               ?" -ForegroundColor Magenta
    Write-Host "?                                                                ?" -ForegroundColor Magenta
    Write-Host "?        React + TypeScript + Vite + Tailwind CSS                ?" -ForegroundColor Magenta
    Write-Host "?                                                                ?" -ForegroundColor Magenta
    Write-Host "??????????????????????????????????????????????????????????????????" -ForegroundColor Magenta
    Write-Host ""
    
    $startTime = Get-Date
    
    try {
        # Execute all steps
        Test-Prerequisites
        New-ViteProject
        Install-Dependencies
        Initialize-Tailwind
        New-FolderStructure
        New-ConfigurationFiles
        New-CoreFiles
        New-ReadmeFile
        New-GitignoreFile
        
        $endTime = Get-Date
        $duration = $endTime - $startTime
        
        # Success summary
        Write-Host ""
        Write-Host "??????????????????????????????????????????????????????????????????" -ForegroundColor Green
        Write-Host "?                                                                ?" -ForegroundColor Green
        Write-Host "?                  ? SETUP COMPLETED SUCCESSFULLY!                ?" -ForegroundColor Green
        Write-Host "?                                                                ?" -ForegroundColor Green
        Write-Host "??????????????????????????????????????????????????????????????????" -ForegroundColor Green
        Write-Host ""
        
        Write-Host "?? Setup Summary:" -ForegroundColor Cyan
        Write-Host "     Project Location: $FrontendDir" -ForegroundColor White
        Write-Host "     Package Manager: $PackageManager" -ForegroundColor White
        Write-Host "     Time Taken: $($duration.TotalSeconds) seconds" -ForegroundColor White
        Write-Host ""
        
        Write-Host "?? Next Steps:" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "   1. Navigate to project:" -ForegroundColor White
        Write-Host "      cd $FrontendDir" -ForegroundColor Gray
        Write-Host ""
        Write-Host "   2. Start development server:" -ForegroundColor White
        Write-Host "      npm run dev" -ForegroundColor Gray
        Write-Host ""
        Write-Host "   3. Open browser:" -ForegroundColor White
        Write-Host "      http://localhost:3000" -ForegroundColor Gray
        Write-Host ""
        Write-Host "   4. Start backend API (if not running):" -ForegroundColor White
        Write-Host "      cd $BackendDir" -ForegroundColor Gray
        Write-Host "      dotnet run --project src\WebApi" -ForegroundColor Gray
        Write-Host ""
        
        Write-Host "?? Documentation:" -ForegroundColor Cyan
        Write-Host "     Frontend Plan: $BackendDir\docs\FRONTEND_WEB_DEVELOPMENT_PLAN.md" -ForegroundColor White
        Write-Host "     Backend API: http://localhost:5188/swagger" -ForegroundColor White
        Write-Host "     Project README: $FrontendDir\README.md" -ForegroundColor White
        Write-Host ""
        
        Write-Host "?? Pro Tips:" -ForegroundColor Magenta
        Write-Host "     Install VS Code extensions: ESLint, Prettier, Tailwind CSS IntelliSense" -ForegroundColor White
        Write-Host "     Use pnpm for faster installs: npm i -g pnpm" -ForegroundColor White
        Write-Host "     Check package.json scripts for all available commands" -ForegroundColor White
        Write-Host ""
        
        Write-Success "Happy coding! ??"
    }
    catch {
        Write-Host ""
        Write-Host "??????????????????????????????????????????????????????????????????" -ForegroundColor Red
        Write-Host "?                                                                ?" -ForegroundColor Red
        Write-Host "?                    ? SETUP FAILED!                             ?" -ForegroundColor Red
        Write-Host "?                                                                ?" -ForegroundColor Red
        Write-Host "??????????????????????????????????????????????????????????????????" -ForegroundColor Red
        Write-Host ""
        Write-ErrorMsg "Error: $_"
        Write-Host ""
        Write-Host "Please check the error message above and try again." -ForegroundColor Yellow
        Write-Host "If the issue persists, please refer to the documentation or seek help." -ForegroundColor Yellow
        exit 1
    }
}

# Run the setup
Start-Setup
