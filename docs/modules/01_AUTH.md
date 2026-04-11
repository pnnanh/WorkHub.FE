# Auth Module (Frontend Business Logic)

## 1. Scope and Responsibility

Auth module owns all unauthenticated entry flows and credential lifecycle:

- Login, register, forgot/reset password, verify email
- Session refresh and logout
- Guard interaction with private routes

## 2. Route Mapping and Access

Routes from `src/config/routes.config.ts` and `src/router/index.tsx`:

- `/login`
- `/register`
- `/forgot-password`
- `/reset-password`
- `/verify-email`
All are public routes. Private app routes are protected by `PrivateRoute`.

## 3. Real Code Map

- API: `src/modules/auth/api/auth.api.ts`
- Pages: `src/modules/auth/pages/*`
- Components: `src/modules/auth/components/*`
- Hooks: `src/modules/auth/hooks/*`
- Validators: `src/modules/auth/validators/auth.validators.ts`
- Shared auth core: `src/core/auth/*`

## 4. API Surface Used by Frontend

From `auth.api.ts`:

- `login(payload)`
- `register(payload)`
- `logout()`
- `refresh()`
- `forgotPassword(payload)`
- `resetPassword(payload)`
- `verifyEmail(payload)`
- `changePassword(payload)`
- `getStoredUser()`
- `isAuthenticated()`

Backed by endpoints under `/api/v1/auth/*` in `src/config/api.config.ts`.

## 5. Hook Responsibilities

- `useLogin`, `useRegister`: submit credentials and account creation
- `useForgotPassword`, `useResetPassword`, `useVerifyEmail`: recovery/verification flows
- `useChangePassword`, `useLogout`: authenticated account actions

## 6. Business Rules in Frontend

- Only one auth source of truth (AuthService + AuthContext)
- Token refresh should be centralized; pages should not implement ad-hoc refresh
- Guarded routes redirect unauthenticated users to login
- Auth pages should redirect authenticated users away from login/register

## 7. Integration Dependencies

- Router guards: `src/router/PrivateRoute.tsx`
- API client interceptors: `src/core/api/axios.config.ts`
- Storage utilities and token keys: `src/core/utils/storage.utils.ts`, app config

## 8. Query Key Conventions

Auth module **does not use React Query** for most operations. Authentication state is managed globally through:

- **AuthService** (singleton service pattern)
- **AuthContext** (`src/core/auth/auth.context.tsx`)
- **Hybrid token persistence**:
  - Access token in memory only (`src/core/auth/token.store.ts`)
  - Refresh token in localStorage (session restore)

This centralized approach ensures:

- Single source of truth for auth state
- Automatic token refresh via interceptors
- Consistent logout behavior across all tabs/windows
- Reduced XSS exposure of access tokens

## 9. Cache Invalidation Strategy

When auth state changes, the app invalidates **all user-specific data**:

- **On Login**: Fetch user profile, permissions, preferences
- **On Logout**: Clear all React Query cache (`queryClient.clear()`), reset stores, redirect to login
- **On Token Refresh**: Transparent to components, no cache invalidation needed
- **On Session Expiry**: Force logout flow, clear all cached data

## 10. Error Handling

Auth errors use standard `error.utils.ts` helpers:

**Common Error Scenarios**:

- **401 Unauthorized**: Invalid credentials → Show "Invalid email or password"
- **403 Forbidden**: Account locked/disabled → Show specific message from backend
- **429 Too Many Requests**: Rate limiting → Show "Too many attempts, try again later"
- **Network Error**: Connection lost → Show "Unable to connect, check your internet"
- **Validation Error** (400): Missing/invalid fields → Show field-specific errors

**Error Display**:

- Login/Register forms show errors inline below inputs
- Global errors (network, server) shown in toast/alert
- Password reset flow shows success/error messages on-page

**Error Recovery**:

- Retry button for network errors  
- "Forgot password" link on auth errors
- Auto-logout on token expiry with redirect to login

## 11. i18n Namespace

- `public/locales/en/auth.json`
- `public/locales/vi/auth.json`
