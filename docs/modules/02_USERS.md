# Users Module (Frontend Business Logic)

## 1. Scope and Responsibility

Users module manages user profile and admin user management views:

- Current profile (`/profile`)
- User list and user detail for admin
- User status actions (activate, suspend, deactivate)
- User preferences

## 2. Route Mapping and Access

- `/profile` (authenticated)
- `/users` (admin only)
- `/users/:id` (admin only)
Defined in `src/router/index.tsx` with role check `UserRole.Admin`.

## 3. Real Code Map

- API: `src/modules/users/api/users.api.ts`, `users.graphql.ts`
- Pages: `ProfilePage.tsx`, `UsersListPage.tsx`, `UserDetailPage.tsx`
- Components: `UserAvatar.tsx`, `UserList.tsx`, `UserProfile.tsx`, `UserProfileEdit.tsx`
- Hooks: `useUsers`, `useUserProfile`, `useUpdateProfile`, `useUserMutations`, `useUserPreferences`, `useUsersGraphQL`
- Types: `src/modules/users/types/user.types.ts`
- Validators: `src/modules/users/validators/user.validators.ts`

## 4. API Surface Used by Frontend

From `users.api.ts`:

- `getCurrentUser()`
- `getUserProfile(id)`
- `updateUserProfile(id, payload)`
- `deactivateUser(id, payload?)`
- `activateUser(id)`
- `suspendUser(id)`
- `listUsers(params?)`
- `searchUsers(query)`
- `updatePreferences(preferences)`
- `getUserPreferences(id)`

REST endpoints are under `/api/v1/users*`.

## 5. GraphQL Surface

From `users.graphql.ts`:

- Queries: `GET_USER`, `GET_ME`
- Mutation: `UPDATE_PROFILE`
- Subscription: `ON_USER_PRESENCE_CHANGED`

## 6. Business Rules in Frontend

- Separate self-profile flow from admin user management flow
- Preserve pagination/filter state for user list
- Use optimistic or invalidation strategy consistently after user status mutations
- Keep preference update isolated from profile update payloads

## 7. Query Key Conventions

From `src/modules/users/hooks/*`:

```typescript
['users', params]              // List users with filters
['user', id]                   // Specific user profile
['user', 'me']                 // Current user profile
['user', id, 'preferences']    // User preferences
['user', 'preferences']        // Current user preferences
```

**Reasoning**:

- Hierarchical keys: `['user', id]` for detail, `['users']` for list
- Parameters included in key to separate filtered lists
- Prefix with 'user' (singular) vs 'users' (plural) matches REST convention

## 8. Cache Invalidation Strategy

From `src/modules/users/hooks/useUserMutations.ts` and `useUserPreferences.ts`:

**Mutation → Invalidation Matrix**:

- `activateUser(id)` → invalidate `['user', id]`, `['users']`
- `deactivateUser(id)` → invalidate `['user', id]`, `['users']`  
- `suspendUser(id)` → invalidate `['user', id]`, `['users']`
- `updateUserProfile(id)` → invalidate `['user', id]`, `['users']`
- `updatePreferences()` → invalidate `['user', 'preferences']`

**Reasoning**:

- Status/profile changes affect both detail view and list view
- Preference updates only invalidate preference queries (isolated scope)
- List invalidation ensures user cards reflect latest status/profile

## 9. Error Handling

Uses standard `src/core/utils/error.utils.ts`:

**Common Error Scenarios**:

- **404 Not Found**: User doesn't exist → Show "User not found"
- **403 Forbidden**: Insufficient permissions → Show "You don't have permission to view this user"
- **400 Validation Error**: Invalid profile data → Show field-specific errors (e.g., "Email already in use")
- **409 Conflict**: Cannot deactivate (e.g., last admin) → Show backend message
- **Network Error**: Connection lost → Show "Unable to load users, check your connection"

**Error Display**:

- Profile edit form: Inline validation errors below fields
- User list: Toast notification for activation/deactivation errors
- Admin actions: Confirmation dialog + toast on success/error

**Error Recovery**:

- Retry button on network errors
- Form remains editable on validation errors
- Admin actions can be retried from user list

## 10. i18n Namespace

- `public/locales/en/users.json`
- `public/locales/vi/users.json`
