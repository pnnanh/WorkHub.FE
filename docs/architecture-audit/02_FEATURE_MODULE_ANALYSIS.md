# WorkHub.FE — Feature Module Analysis

**Document Version:** 1.0  
**Scope:** All 14 feature modules — structure, responsibilities, APIs, hooks, and dependencies

---

## Overview

WorkHub.FE organizes all domain logic into 14 feature modules under `src/modules/`. Each module follows a consistent internal structure:

```folder
modules/<feature>/
├── api/          # REST/GraphQL data access
├── components/   # Feature-specific UI
├── hooks/        # Business logic & orchestration
├── pages/        # Screen-level orchestrators
├── types/        # TypeScript definitions
└── validators/   # zod schemas (where applicable)
```

Module dependency direction: `pages → hooks → api`. Components may call hooks.

---

## Module 1: `admin`

**Purpose:** Admin-only dashboard and system management screens  
**Access:** Admin role only (`requiredRoles=[Admin]`)  
**Location:** `src/modules/admin/`

### Pages

| Page                   | Route                        | Notes                      |
| ---------------------- | ---------------------------- | -------------------------- |
| `AdminDashboardPage`   | `/admin`                     | Admin-only landing         |
| `SystemHealthPage`     | `/system/health`             | System status overview     |
| `UiComponentsDemoPage` | `/system/ui-components-demo` | Component library showcase |

### Notes

- Admin module aggregates data from other modules
- No dedicated api/ or hooks/ (consumes core system APIs)
- Access guarded by `PrivateRoute requiredRoles=['Admin']` [`src/router/index.tsx`]

---

## Module 2: `auditlog`

**Purpose:** Activity and entity change audit trail  
**Access:** Admin role only  
**Location:** `src/modules/auditlog/`

### Pages

| Page           | Route        |
| -------------- | ------------ |
| `AuditLogPage` | `/audit-log` |

### API Endpoints

| Endpoint                        | Method | Description           |
| ------------------------------- | ------ | --------------------- |
| `/audit/entities/:type/:id`     | GET    | Entity change history |
| `/audit/users/:userId/activity` | GET    | User activity log     |
| `/audit/search`                 | GET    | Search audit entries  |
| `/audit/export`                 | GET    | Export audit data     |

### Feature Flags

- `AUDIT_LOG_ENABLED: true` [`src/shared/constants/`]

---

## Module 3: `auth`

**Purpose:** Authentication flows — login, registration, password management, email verification  
**Access:** Public routes  
**Location:** `src/modules/auth/`

### Pages

| Page                 | Route              | Loading |
| -------------------- | ------------------ | ------- |
| `LoginPage`          | `/login`           | Eager   |
| `RegisterPage`       | `/register`        | Eager   |
| `ForgotPasswordPage` | `/forgot-password` | Eager   |
| `ResetPasswordPage`  | `/reset-password`  | Eager   |
| `VerifyEmailPage`    | `/verify-email`    | Eager   |

### API Endpoints

| Endpoint                    | Method | Description               |
| --------------------------- | ------ | ------------------------- |
| `/auth/login`               | POST   | Authenticate user         |
| `/auth/register`            | POST   | Create account            |
| `/auth/refresh`             | POST   | Refresh access token      |
| `/auth/logout`              | POST   | Invalidate session        |
| `/auth/verify-email`        | POST   | Confirm email token       |
| `/auth/resend-verification` | POST   | Resend verification email |
| `/auth/forgot-password`     | POST   | Initiate password reset   |
| `/auth/reset-password`      | POST   | Complete password reset   |
| `/auth/change-password`     | POST   | Change current password   |
| `/auth/permissions`         | GET    | Fetch user permissions    |

### Validators

- zod schemas for login, register, forgot-password, reset-password forms
- Located: `src/modules/auth/validators/`
- Integrated with `react-hook-form`

### Notes

- Auth pages are eager-loaded (no `React.lazy`) for fastest possible time-to-interactive
- Auth state managed by `AuthProvider` in `src/core/auth/auth.context.tsx`
- Forms use `react-hook-form` + `zod` with i18n-aware error messages

---

## Module 4: `calendar`

**Purpose:** Calendar views and event management with conflict detection  
**Location:** `src/modules/calendar/`

### Pages

| Page              | Route           | Loading |
| ----------------- | --------------- | ------- |
| `CalendarPage`    | `/calendar`     | Lazy    |
| `EventDetailPage` | `/calendar/:id` | Lazy    |

### API Endpoints

| Endpoint                   | Method         | Description                  |
| -------------------------- | -------------- | ---------------------------- |
| `/calendar`                | GET            | Get calendar data            |
| `/calendar/events`         | GET/POST       | List/create events           |
| `/calendar/events/:id`     | GET/PUT/DELETE | Event CRUD                   |
| `/calendar/suggest-times`  | GET            | AI-assisted time suggestions |
| `/calendar/leave`          | POST           | Submit leave request         |
| `/calendar/conflict-check` | POST           | Check time conflicts         |
| `/calendar/availability`   | GET            | User availability            |

---

## Module 5: `chat`

**Purpose:** Real-time team chat with rooms, messages, reactions, threads, and typing indicators  
**Location:** `src/modules/chat/`

### Pages

| Page       | Route           | Loading               |
| ---------- | --------------- | --------------------- |
| `ChatPage` | `/chat`         | Lazy                  |
| `ChatPage` | `/chat/:roomId` | Lazy (same component) |

### Hooks

| Hook               | Responsibility                                                   |
| ------------------ | ---------------------------------------------------------------- |
| `useChatHub`       | SignalR connection, room state via `useReducer`, typing timeouts |
| `useChatMessages`  | Message history queries, pagination                              |
| `useChatMutations` | Send, edit, delete, pin/unpin, react to messages                 |
| `useChatRooms`     | Room list queries, room creation                                 |
| `useChatPageState` | Active room selection, search state                              |

### API Endpoints

| Endpoint                   | Method          | Description              |
| -------------------------- | --------------- | ------------------------ |
| `/chat/rooms`              | GET/POST        | List/create rooms        |
| `/chat/rooms/:id`          | GET/PUT/DELETE  | Room management          |
| `/chat/rooms/:id/members`  | GET/POST/DELETE | Room membership          |
| `/chat/rooms/:id/mute`     | POST            | Mute/unmute room         |
| `/chat/messages`           | GET/POST        | Messages with pagination |
| `/chat/messages/:id`       | PUT/DELETE      | Edit/delete message      |
| `/chat/messages/:id/pin`   | POST            | Pin/unpin message        |
| `/chat/messages/:id/react` | POST            | Add/remove reaction      |
| `/chat/messages/search`    | GET             | Search messages          |

### SignalR Hub [`src/modules/chat/signalr/chat.hub.ts`]

**Server Methods (outbound):**

- `JoinRoom(roomId)` — subscribe to room events
- `LeaveRoom(roomId)` — unsubscribe
- `SendMessage(roomId, content)` — send message
- `NotifyTyping(roomId)` / `StopTyping(roomId)` — typing indicators

**Client Events (inbound):**
| Event | Alias | Description |
|-------|-------|-------------|
| `ReceiveMessage` | `NewMessage` | New message received |
| `MessageEdited` | — | Message was edited |
| `MessageDeleted` | — | Message was deleted |
| `RoomUpdated` | — | Room metadata changed |
| `MessagePinned` | `Unpinned` | Pin state changed |
| `MessagesRead` | — | Read receipt |
| `RoomMuted` | `RoomUnmuted` | Mute state changed |
| `UserTyping` | `StopTyping` | Typing indicator |
| `MessageReaction` | `ReactionAdded` / `ReactionRemoved` | Reaction events |
| `MemberJoined` | `MemberAdded` | Room membership |
| `MemberLeft` | `MemberRemoved` | Room membership |
| `ConnectionState` | — | Hub connection status |

**`useChatHub` Hook Details:**

- `useReducer` manages room state: `{ messages: Message[], typingUsers: Map<roomId, Set<userId>> }`
- State resets on `roomId` change (no stale messages from previous room)
- 4-second typing timeout (auto-clears if StopTyping never arrives)
- Normalizes PascalCase SignalR payloads to camelCase
- Hub instance is a singleton: `chatHub` — connects once, persists across navigation

### Feature Flags

- `CHAT_ENABLED: true`

---

## Module 6: `dashboard`

**Purpose:** Overview screen aggregating data from multiple domains  
**Loading:** `DashboardPage` is **EAGER** (not lazy) — default landing after login  
**Location:** `src/modules/dashboard/`

### Pages

| Page            | Route        | Loading   |
| --------------- | ------------ | --------- |
| `DashboardPage` | `/dashboard` | **Eager** |

### Data Sources (consumed hooks)

| Hook                  | Source Module | Data                      |
| --------------------- | ------------- | ------------------------- |
| `useTaskStatistics`   | tasks         | Task completion stats     |
| `useOverdueTasks`     | tasks         | Overdue task list         |
| `useMyTasks`          | tasks         | Assigned task list        |
| `useUpcomingMeetings` | meetings      | Next N meetings           |
| `useNotifications`    | notifications | Recent notifications      |
| `useUnreadCount`      | notifications | Unread notification badge |

### Notes

- DashboardPage triggers 6 parallel queries on mount
- 9 inline `isPending/isLoading` checks (tech debt — see `12_TECHNICAL_DEBT.md`)
- Route `/` redirects to `/dashboard`

---

## Module 7: `files-storage`

**Purpose:** File upload, download, sharing, and organization  
**Location:** `src/modules/files-storage/`

### Pages

| Page        | Route    | Loading |
| ----------- | -------- | ------- |
| `FilesPage` | `/files` | Lazy    |

### API Endpoints

| Endpoint                  | Method     | Description                 |
| ------------------------- | ---------- | --------------------------- |
| `/files/upload`           | POST       | Upload file (max 50MB)      |
| `/files/:id/download`     | GET        | Download file               |
| `/files/:id/url`          | GET        | Get presigned URL           |
| `/files/:id`              | GET/DELETE | File metadata / delete      |
| `/files`                  | GET        | List files                  |
| `/files/recent`           | GET        | Recently accessed files     |
| `/files/:id/share`        | POST       | Share file                  |
| `/files/entity/:type/:id` | GET        | Files attached to an entity |
| `/files/statistics`       | GET        | Storage usage statistics    |

### Feature Flags

- `FILE_STORAGE_ENABLED: true`

---

## Module 8: `meetings`

**Purpose:** Meeting scheduling, management, and meeting detail coordination  
**Location:** `src/modules/meetings/`

### Pages

| Page                | Route           | Loading |
| ------------------- | --------------- | ------- |
| `MeetingsPage`      | `/meetings`     | Lazy    |
| `MeetingDetailPage` | `/meetings/:id` | Lazy    |

### Hooks

| Hook                  | Responsibility                                       |
| --------------------- | ---------------------------------------------------- |
| `useUpcomingMeetings` | Upcoming meetings query (also consumed by dashboard) |

### API Endpoints

| Endpoint                  | Method          | Description               |
| ------------------------- | --------------- | ------------------------- |
| `/meetings`               | GET/POST        | List/create meetings      |
| `/meetings/:id`           | GET/PUT/DELETE  | Meeting CRUD              |
| `/meetings/:id/attendees` | GET/POST/DELETE | Attendee management       |
| `/meetings/:id/start`     | POST            | Start meeting             |
| `/meetings/:id/end`       | POST            | End meeting               |
| `/meetings/:id/minutes`   | GET/POST        | Meeting minutes           |
| `/meetings/:id/agenda`    | GET/POST        | Meeting agenda            |
| `/meetings/:id/respond`   | POST            | Accept/decline invitation |

---

## Module 9: `notifications`

**Purpose:** Real-time notification delivery, management, and notification center  
**Location:** `src/modules/notifications/`

### Pages

| Page                 | Route            | Loading |
| -------------------- | ---------------- | ------- |
| `NotificationCenter` | `/notifications` | Lazy    |

### Hooks

| Hook                        | Responsibility                                   |
| --------------------------- | ------------------------------------------------ |
| `useNotificationHub`        | SignalR connection, real-time delivery           |
| `useNotifications`          | Notification list queries                        |
| `useNotificationMutations`  | Mark read, clear, delete                         |
| `useNotificationSettings`   | Per-type notification preferences                |
| `useNotificationStatistics` | Stats for notification center header             |
| `useUnreadCount`            | Badge count for Sidebar (also used by dashboard) |
| `useNotificationStream`     | Server-sent events / streaming notifications     |

### API Endpoints

| Endpoint                    | Method     | Description                   |
| --------------------------- | ---------- | ----------------------------- |
| `/notifications`            | GET        | List notifications            |
| `/notifications/:id`        | GET/DELETE | Notification detail           |
| `/notifications/:id/read`   | POST       | Mark as read                  |
| `/notifications/read-all`   | POST       | Mark all as read              |
| `/notifications/clear`      | DELETE     | Clear all                     |
| `/notifications/settings`   | GET/PUT    | Notification preferences      |
| `/notifications/stream`     | GET        | SSE stream                    |
| `/notifications/statistics` | GET        | Unread count + type breakdown |

### SignalR Hub [`src/modules/notifications/signalr/notification.hub.ts`]

**Server Methods (outbound):**

- `JoinUserGroup(userId)` — subscribe to personal notification channel

**Client Events (inbound):**
| Event | Alias | Description |
|-------|-------|-------------|
| `NotificationReceived` | `ReceiveNotification` | New notification |
| `NotificationRead` | — | Read receipt |
| `NotificationsCleared` | — | All cleared |

**`useNotificationHub` behavior:**

- Connects when `userId` is available from `userStore.profile?.id`
- On `NotificationReceived`: invalidates `notificationKeys.all()` queries (triggers refetch)
- On disconnect: stops hub

### Feature Flags

- `NOTIFICATIONS_ENABLED: true`

---

## Module 10: `organizations`

**Purpose:** Organization management, membership, invitations, settings  
**Location:** `src/modules/organizations/`

### Pages

| Page                       | Route                           | Access | Loading |
| -------------------------- | ------------------------------- | ------ | ------- |
| `OrganizationsPage`        | `/organizations`                | Admin  | Lazy    |
| `OrganizationPage`         | `/organizations/:id`            | Member | Lazy    |
| `OrganizationSettingsPage` | `/organizations/:id/settings`   | Admin  | Lazy    |
| `InvitationResponsePage`   | `/invitations/:orgId/:inviteId` | Auth   | Lazy    |

### API Endpoints

| Endpoint                                           | Method         | Description               |
| -------------------------------------------------- | -------------- | ------------------------- |
| `/organizations`                                   | GET/POST       | List/create organizations |
| `/organizations/:id`                               | GET/PUT/DELETE | Organization CRUD         |
| `/organizations/:id/members`                       | GET/POST       | Member list / add member  |
| `/organizations/:id/members/:userId`               | DELETE         | Remove member             |
| `/organizations/:id/invite`                        | POST           | Send invitation           |
| `/organizations/:id/invitations`                   | GET            | List invitations          |
| `/organizations/:id/invitations/:inviteId`         | DELETE         | Revoke invitation         |
| `/organizations/:id/invitations/:inviteId/respond` | POST           | Accept/decline invite     |
| `/organizations/:id/transfer-ownership`            | POST           | Transfer org ownership    |
| `/organizations/:id/statistics`                    | GET            | Org usage statistics      |

---

## Module 11: `settings`

**Purpose:** User settings, preferences, and account management  
**Location:** `src/modules/settings/`

### Pages

| Page           | Route       | Loading |
| -------------- | ----------- | ------- |
| `SettingsPage` | `/settings` | Lazy    |

### Feature Coverage (likely)

- Profile settings
- User preferences (language, theme, etc.)
- Notification preferences
- Password change (via `/auth/change-password`)

---

## Module 12: `tasks`

**Purpose:** Full task lifecycle management — creation, assignment, workflow, collaboration  
**Location:** `src/modules/tasks/`

### Pages

| Page             | Route             | Loading |
| ---------------- | ----------------- | ------- |
| `TasksPage`      | `/tasks`          | Lazy    |
| `MyTasksPage`    | `/tasks/my-tasks` | Lazy    |
| `TaskDetailPage` | `/tasks/:id`      | Lazy    |

### Hooks

| Hook                       | Responsibility                                 |
| -------------------------- | ---------------------------------------------- |
| `useTasks`                 | Task list query with filters                   |
| `useTask`                  | Single task query                              |
| `useMyTasks`               | Tasks assigned to current user                 |
| `useOverdueTasks`          | Overdue tasks (also used by dashboard)         |
| `useTaskStatistics`        | Task completion stats (also used by dashboard) |
| `useTaskMutations`         | Create, update, delete, assign, status change  |
| `useTaskAttachments`       | Attachment upload/download                     |
| `useTaskHistory`           | Change history log                             |
| `useTaskLabels`            | Label management                               |
| `useTaskDetailPageActions` | Detail page action orchestration               |
| `useTasksPageState`        | Filter/sort/view state for task list           |
| `useTasksGraphQL`          | Task data via Apollo/GraphQL                   |

### `useTasksPageState` State

```typescript
{
  search: string
  statusFilter: TaskStatus | null
  priorityFilter: TaskPriority | null
  assigneeFilter: string | null
  isCreateModalOpen: boolean
  organizationId: string | null
  viewMode: 'list' | 'board'
}
```

### API Endpoints

| Endpoint                 | Method              | Description        |
| ------------------------ | ------------------- | ------------------ |
| `/tasks`                 | GET/POST            | List/create tasks  |
| `/tasks/:id`             | GET/PUT/DELETE      | Task CRUD          |
| `/tasks/bulk/status`     | POST                | Bulk status change |
| `/tasks/bulk/assign`     | POST                | Bulk assignment    |
| `/tasks/bulk/cancel`     | POST                | Bulk cancel        |
| `/tasks/bulk/delete`     | DELETE              | Bulk delete        |
| `/tasks/:id/comments`    | GET/POST            | Task comments      |
| `/tasks/:id/checklist`   | GET/POST/PUT/DELETE | Checklist items    |
| `/tasks/:id/labels`      | GET/POST/DELETE     | Label management   |
| `/tasks/:id/reminder`    | POST                | Set reminder       |
| `/tasks/:id/blockers`    | GET/POST/DELETE     | Blocker tasks      |
| `/tasks/:id/attachments` | GET/POST/DELETE     | File attachments   |
| `/tasks/:id/history`     | GET                 | Change history     |
| `/tasks/:id/duplicate`   | POST                | Duplicate task     |

### React Query Keys

```typescript
taskKeys.all() = ['tasks', 'all']
taskKeys.detail(id) = ['tasks', 'detail', id]
taskKeys.statistics() = ['tasks', 'statistics']
taskKeys.comments(id) = ['tasks', 'comments', id]
taskKeys.labels(id) = ['tasks', 'labels', id]
taskKeys.attachments(id) = ['tasks', 'attachments', id]
taskKeys.blockers(id) = ['tasks', 'blockers', id]
```

### Features

- Create/update/delete tasks
- Assign/unassign to team members
- Status workflow management
- Comments with threading
- Checklist items with drag-and-drop reordering (`@dnd-kit`)
- Label tagging
- Blocker relationships (task dependencies)
- File attachments
- Set reminders
- View change history
- Duplicate tasks
- Bulk operations (status, assign, cancel, delete)
- List view and board (Kanban) view
- GraphQL data fetching via `useTasksGraphQL` + Apollo Client

---

## Module 13: `teams`

**Purpose:** Team creation, membership, and team detail management  
**Location:** `src/modules/teams/`

### Pages

| Page             | Route        | Loading |
| ---------------- | ------------ | ------- |
| `TeamsPage`      | `/teams`     | Lazy    |
| `TeamDetailPage` | `/teams/:id` | Lazy    |

### API Endpoints

| Endpoint                | Method          | Description       |
| ----------------------- | --------------- | ----------------- |
| `/teams`                | GET/POST        | List/create teams |
| `/teams/:id`            | GET/PUT/DELETE  | Team CRUD         |
| `/teams/:id/members`    | GET/POST/DELETE | Member management |
| `/teams/:id/lead`       | PUT             | Set team lead     |
| `/teams/:id/unarchive`  | POST            | Unarchive team    |
| `/teams/:id/statistics` | GET             | Team statistics   |
| `/teams/search`         | GET             | Search teams      |

---

## Module 14: `users`

**Purpose:** User profile management, user directory (admin), and user administration  
**Location:** `src/modules/users/`

### Pages

| Page             | Route        | Access | Loading |
| ---------------- | ------------ | ------ | ------- |
| `ProfilePage`    | `/profile`   | Auth   | Lazy    |
| `UsersListPage`  | `/users`     | Admin  | Lazy    |
| `UserDetailPage` | `/users/:id` | Admin  | Lazy    |

### API Endpoints

| Endpoint                  | Method  | Description              |
| ------------------------- | ------- | ------------------------ |
| `/users/me`               | GET     | Current user profile     |
| `/users/:id`              | GET     | User by ID               |
| `/users/:id/profile`      | PUT     | Update profile           |
| `/users/deactivate`       | POST    | Deactivate account       |
| `/users/activate`         | POST    | Reactivate account       |
| `/users/suspend`          | POST    | Suspend account          |
| `/users/search`           | GET     | Search users             |
| `/users/me/permissions`   | GET     | Current user permissions |
| `/users/preferences`      | GET/PUT | User preferences         |
| `/users/presence/:userId` | GET     | Online presence          |
| `/users/presence/update`  | POST    | Update own presence      |

---

## Module Dependency Map

```
dashboard ──► tasks (useTaskStatistics, useOverdueTasks, useMyTasks)
dashboard ──► meetings (useUpcomingMeetings)
dashboard ──► notifications (useNotifications, useUnreadCount)

tasks     ──► core/api (request<T>())
tasks     ──► core/auth (useAuth for userId context)

chat      ──► core/api (SignalR, REST)
chat      ──► core/auth (token for hub connection)

notifications ──► core/api (SignalR, REST)
notifications ──► userStore (profile.id for hub group join) ⚠️ tech debt

auth      ──► core/auth (AuthProvider, tokenStore, AuthService)

ALL       ──► shared/components (UI primitives)
ALL       ──► core/hooks (useAuth, useApiQuery, etc.)
```

---

## Feature Flag Reference

| Flag                     | Value  | Controls               |
| ------------------------ | ------ | ---------------------- |
| `CHAT_ENABLED`           | `true` | Chat module visibility |
| `NOTIFICATIONS_ENABLED`  | `true` | Notification module    |
| `FILE_STORAGE_ENABLED`   | `true` | Files module           |
| `AUDIT_LOG_ENABLED`      | `true` | Audit log module       |
| `DARK_MODE_ENABLED`      | `true` | Theme toggle           |
| `MULTI_LANGUAGE_ENABLED` | `true` | Language switcher      |

Source: [`src/shared/constants/`] (app.config.ts)
