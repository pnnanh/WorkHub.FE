# WorkHub Backend API Reference for Frontend

This document is the canonical reference for FE developers to understand what the WorkHub backend exposes, so FE code can stay in sync with BE changes.

> **Backend stack:** ASP.NET Core .NET 10 · Modular Monolith · Clean Architecture + DDD + CQRS  
> **Base URL (dev):** `http://localhost:5000` (or proxied via Vite dev-server)  
> **REST prefix:** `/api/v1/`  
> **GraphQL endpoint:** `/graphql`  
> **SignalR hubs:** `/hubs/chat`, `/hubs/notifications`  
> **SSE stream:** `/api/notifications/stream`

---

## Authentication

All authenticated endpoints require:

```text
Authorization: Bearer <access_token>
```

| Endpoint                       | Method | Description                                   |
| ------------------------------ | ------ | --------------------------------------------- |
| `/api/v1/auth/register`        | POST   | Register new user                             |
| `/api/v1/auth/login`           | POST   | Login, returns `accessToken` + `refreshToken` |
| `/api/v1/auth/refresh`         | POST   | Exchange refresh token for new access token   |
| `/api/v1/auth/logout`          | POST   | Invalidate refresh token                      |
| `/api/v1/auth/verify-email`    | POST   | Verify email with token                       |
| `/api/v1/auth/change-password` | POST   | Change password (requires old password)       |
| `/api/v1/auth/forgot-password` | POST   | Request password reset email                  |
| `/api/v1/auth/reset-password`  | POST   | Reset password with token                     |

**Token flow:**

- Access token is **in-memory only** (not localStorage) — see `tokenStore` in `src/core/auth/token.store.ts`
- Refresh token is in `localStorage` under key `refreshToken`
- FE stores access token via `tokenStore.setAccessToken()`

---

## Users

| Endpoint                        | Method | Description              |
| ------------------------------- | ------ | ------------------------ |
| `/api/v1/users/me`              | GET    | Get own profile          |
| `/api/v1/users`                 | GET    | List all users           |
| `/api/v1/users/search`          | GET    | Search users (`?query=`) |
| `/api/v1/users/:id`             | GET    | Get user profile         |
| `/api/v1/users/:id/profile`     | PUT    | Update user profile      |
| `/api/v1/users/:id`             | DELETE | Deactivate user          |
| `/api/v1/users/:id/activate`    | PUT    | Activate user            |
| `/api/v1/users/:id/suspend`     | PUT    | Suspend user             |
| `/api/v1/users/preferences`     | PUT    | Update own preferences   |
| `/api/v1/users/:id/preferences` | GET    | Get user preferences     |

---

## Organizations

| Endpoint                                                  | Method | Description                 |
| --------------------------------------------------------- | ------ | --------------------------- |
| `/api/v1/organizations`                                   | POST   | Create organization         |
| `/api/v1/organizations`                                   | GET    | List user's organizations   |
| `/api/v1/organizations/:id`                               | GET    | Get organization            |
| `/api/v1/organizations/:id`                               | PUT    | Update organization         |
| `/api/v1/organizations/:id`                               | DELETE | Archive/delete organization |
| `/api/v1/organizations/:id/members`                       | GET    | List members                |
| `/api/v1/organizations/:id/members`                       | POST   | Add member                  |
| `/api/v1/organizations/:id/members/:userId`               | DELETE | Remove member               |
| `/api/v1/organizations/:id/members/:userId/role`          | PUT    | Update member role          |
| `/api/v1/organizations/:id/transfer-ownership`            | POST   | Transfer ownership          |
| `/api/v1/organizations/:id/invite`                        | POST   | Bulk invite (sends emails)  |
| `/api/v1/organizations/:id/invitations`                   | GET    | List invitations            |
| `/api/v1/organizations/:id/invitations/:inviteId`         | DELETE | Cancel invitation           |
| `/api/v1/organizations/:id/invitations/:inviteId/resend`  | POST   | Resend invitation email     |
| `/api/v1/organizations/:id/invitations/:inviteId/accept`  | POST   | **Accept invitation**       |
| `/api/v1/organizations/:id/invitations/:inviteId/decline` | POST   | **Decline invitation**      |
| `/api/v1/organizations/:id/statistics`                    | GET    | Get org statistics          |

**Roles:** `Owner`, `Admin`, `Member`

---

## Teams

| Endpoint                            | Method | Description         |
| ----------------------------------- | ------ | ------------------- |
| `/api/v1/teams`                     | POST   | Create team         |
| `/api/v1/teams`                     | GET    | List teams          |
| `/api/v1/teams/search`              | GET    | Search teams        |
| `/api/v1/teams/:id`                 | GET    | Get team            |
| `/api/v1/teams/:id`                 | PUT    | Update team         |
| `/api/v1/teams/:id`                 | DELETE | Archive team        |
| `/api/v1/teams/:id/unarchive`       | PUT    | Unarchive team      |
| `/api/v1/teams/:id/members`         | GET    | List team members   |
| `/api/v1/teams/:id/members`         | POST   | Add member          |
| `/api/v1/teams/:id/members/:userId` | DELETE | Remove member       |
| `/api/v1/teams/:id/lead`            | PUT    | Transfer team lead  |
| `/api/v1/teams/:id/statistics`      | GET    | Get team statistics |

**Roles:** `Lead`, `Member`

---

## Tasks

| Endpoint                                     | Method | Description                   |
| -------------------------------------------- | ------ | ----------------------------- |
| `/api/v1/tasks`                              | POST   | Create task                   |
| `/api/v1/tasks`                              | GET    | List tasks (filterable)       |
| `/api/v1/tasks/my`                           | GET    | Current user's tasks          |
| `/api/v1/tasks/search`                       | GET    | Full-text search tasks        |
| `/api/v1/tasks/overdue`                      | GET    | Overdue tasks                 |
| `/api/v1/tasks/statistics`                   | GET    | Task statistics               |
| `/api/v1/tasks/:id`                          | GET    | Get task details              |
| `/api/v1/tasks/:id`                          | PUT    | Update task                   |
| `/api/v1/tasks/:id`                          | DELETE | Delete/cancel task            |
| `/api/v1/tasks/:id/assign`                   | POST   | Assign to user                |
| `/api/v1/tasks/:id/unassign`                 | POST   | Unassign                      |
| `/api/v1/tasks/:id/status`                   | PUT    | Change status                 |
| `/api/v1/tasks/:id/complete`                 | POST   | Mark complete                 |
| `/api/v1/tasks/:id/duplicate`                | POST   | Duplicate task                |
| `/api/v1/tasks/:id/history`                  | GET    | Task change history           |
| `/api/v1/tasks/:id/comments`                 | GET    | List comments                 |
| `/api/v1/tasks/:id/comments`                 | POST   | Add comment                   |
| `/api/v1/tasks/:id/comments/:commentId`      | PUT    | Edit comment                  |
| `/api/v1/tasks/:id/comments/:commentId`      | DELETE | Delete comment                |
| `/api/v1/tasks/:id/checklist`                | POST   | Add checklist item            |
| `/api/v1/tasks/:id/checklist/:itemId/toggle` | PUT    | Toggle checklist item         |
| `/api/v1/tasks/:id/checklist/:itemId`        | DELETE | Delete checklist item         |
| `/api/v1/tasks/:id/checklist/reorder`        | PUT    | **Reorder checklist items**   |
| `/api/v1/tasks/:id/labels`                   | GET    | Get labels                    |
| `/api/v1/tasks/:id/labels`                   | POST   | **Add label**                 |
| `/api/v1/tasks/:id/labels/:labelId`          | DELETE | **Remove label**              |
| `/api/v1/tasks/:id/reminder`                 | POST   | Set reminder                  |
| `/api/v1/tasks/:id/reminder`                 | DELETE | Remove reminder               |
| `/api/v1/tasks/:id/attachments`              | GET    | List attachments              |
| `/api/v1/tasks/:id/attachments`              | POST   | Add attachment (links fileId) |
| `/api/v1/tasks/bulk/status`                  | PUT    | **Bulk update status**        |
| `/api/v1/tasks/bulk/assign`                  | PUT    | **Bulk assign**               |
| `/api/v1/tasks/bulk/cancel`                  | PUT    | **Bulk cancel**               |

**TaskStatus enum (string values):** `ToDo`, `InProgress`, `InReview`, `Done`, `Cancelled`  
**TaskPriority enum (string values):** `Low`, `Medium`, `High`, `Urgent`

---

## Calendar

| Endpoint                                        | Method | Description                |
| ----------------------------------------------- | ------ | -------------------------- |
| `/api/v1/calendar`                              | GET    | Get calendar events        |
| `/api/v1/calendar/events`                       | POST   | Create event               |
| `/api/v1/calendar/events/:id`                   | GET    | Get event                  |
| `/api/v1/calendar/events/:id`                   | PUT    | Update event               |
| `/api/v1/calendar/events/:id`                   | DELETE | Delete event               |
| `/api/v1/calendar/events/:id/attendees`         | POST   | Add attendee               |
| `/api/v1/calendar/events/:id/attendees/:userId` | DELETE | Remove attendee            |
| `/api/v1/calendar/events/:id/respond`           | POST   | Respond to event invite    |
| `/api/v1/calendar/events/:id/attendees`         | GET    | Get attendees              |
| `/api/v1/calendar/suggest-times`                | POST   | Suggest meeting times      |
| `/api/v1/calendar/leave`                        | POST   | Mark leave                 |
| `/api/v1/calendar/conflict-check`               | POST   | Check scheduling conflicts |
| `/api/v1/calendar/availability`                 | GET    | Get availability           |

---

## Meetings

| Endpoint                                 | Method | Description        |
| ---------------------------------------- | ------ | ------------------ |
| `/api/v1/meetings`                       | POST   | Create meeting     |
| `/api/v1/meetings`                       | GET    | List meetings      |
| `/api/v1/meetings/search`                | GET    | Search meetings    |
| `/api/v1/meetings/upcoming`              | GET    | Upcoming meetings  |
| `/api/v1/meetings/:id`                   | GET    | Get meeting        |
| `/api/v1/meetings/:id`                   | PUT    | Update meeting     |
| `/api/v1/meetings/:id/attendees`         | GET    | Get attendees      |
| `/api/v1/meetings/:id/attendees`         | POST   | Add attendee       |
| `/api/v1/meetings/:id/attendees/:userId` | DELETE | Remove attendee    |
| `/api/v1/meetings/:id/reschedule`        | PUT    | Reschedule         |
| `/api/v1/meetings/:id/start`             | POST   | Start meeting      |
| `/api/v1/meetings/:id/end`               | POST   | End meeting        |
| `/api/v1/meetings/:id/cancel`            | POST   | Cancel meeting     |
| `/api/v1/meetings/:id/respond`           | POST   | Respond to invite  |
| `/api/v1/meetings/:id/minutes`           | POST   | Add minutes        |
| `/api/v1/meetings/:id/minutes`           | PUT    | Update minutes     |
| `/api/v1/meetings/:id/notes`             | POST   | Add notes          |
| `/api/v1/meetings/:id/agenda`            | GET    | Get agenda         |
| `/api/v1/meetings/:id/agenda`            | POST   | Add agenda item    |
| `/api/v1/meetings/:id/agenda/:itemId`    | PUT    | Update agenda item |
| `/api/v1/meetings/:id/agenda/:itemId`    | DELETE | Delete agenda item |

---

## Chat

| Endpoint                                            | Method | Description                                      |
| --------------------------------------------------- | ------ | ------------------------------------------------ |
| `/api/v1/chat/rooms`                                | GET    | List rooms                                       |
| `/api/v1/chat/rooms`                                | POST   | Create room                                      |
| `/api/v1/chat/rooms/:id`                            | GET    | Get room                                         |
| `/api/v1/chat/rooms/:id`                            | PUT    | Update room                                      |
| `/api/v1/chat/rooms/:id`                            | DELETE | **Delete room**                                  |
| `/api/v1/chat/rooms/:id/mute`                       | POST   | **Mute room** (body: `{ muteDurationMinutes? }`) |
| `/api/v1/chat/rooms/:id/mute`                       | DELETE | **Unmute room**                                  |
| `/api/v1/chat/rooms/:id/messages`                   | GET    | Get message history                              |
| `/api/v1/chat/rooms/:id/messages`                   | POST   | Send message                                     |
| `/api/v1/chat/rooms/:id/messages/:parentId/replies` | GET    | **Get thread replies**                           |
| `/api/v1/chat/rooms/:id/pinned`                     | GET    | **Get pinned messages**                          |
| `/api/v1/chat/rooms/:id/search`                     | GET    | Search messages                                  |
| `/api/v1/chat/rooms/:id/members`                    | GET    | Get members                                      |
| `/api/v1/chat/rooms/:id/members`                    | POST   | Add member                                       |
| `/api/v1/chat/rooms/:id/members/:userId`            | DELETE | Remove member                                    |
| `/api/v1/chat/rooms/:id/members/:userId/role`       | PUT    | Change member role                               |
| `/api/v1/chat/rooms/:id/leave`                      | POST   | Leave room                                       |
| `/api/v1/chat/rooms/:id/read`                       | POST   | Mark as read                                     |
| `/api/v1/chat/rooms/:id/transfer-creator`           | PUT    | Transfer creator                                 |
| `/api/v1/chat/messages/:id`                         | PUT    | Edit message                                     |
| `/api/v1/chat/messages/:id`                         | DELETE | Delete message                                   |
| `/api/v1/chat/messages/:id/pin`                     | POST   | **Pin message**                                  |
| `/api/v1/chat/messages/:id/pin`                     | DELETE | **Unpin message**                                |
| `/api/v1/chat/messages/:id/react`                   | POST   | Add reaction                                     |
| `/api/v1/chat/messages/:id/react`                   | DELETE | Remove reaction                                  |

**ChatRoomType:** `DirectMessage`, `Group`, `Channel`  
**RoomMemberRole:** `Admin`, `Member`  
**Reaction enum (int):** `ThumbsUp=0`, `Heart=1`, `Laugh=2`, `Wow=3`, `Sad=4`, `Angry=5`

### SignalR Hub: `/hubs/chat`

Connect with `Authorization: Bearer <token>` (pass via query string or header).

| Event (Server → Client) | Payload                            | Description           |
| ----------------------- | ---------------------------------- | --------------------- |
| `NewMessage`            | `Message`                          | New message received  |
| `MessageEdited`         | `{ messageId, content, editedAt }` | Message was edited    |
| `MessageDeleted`        | `{ messageId, roomId }`            | Message deleted       |
| `MessagePinned`         | `{ messageId, roomId, pinnedBy }`  | Message pinned        |
| `MessageUnpinned`       | `{ messageId, roomId }`            | Message unpinned      |
| `UserTyping`            | `{ userId, userName, roomId }`     | User is typing        |
| `UserStoppedTyping`     | `{ userId, roomId }`               | User stopped typing   |
| `RoomUpdated`           | `ChatRoom`                         | Room metadata updated |
| `RoomMuted`             | `{ roomId, mutedUntil? }`          | Room was muted        |
| `RoomUnmuted`           | `{ roomId }`                       | Room was unmuted      |
| `MemberAdded`           | `{ roomId, userId }`               | Member added          |
| `MemberRemoved`         | `{ roomId, userId }`               | Member removed        |
| `ReactionAdded`         | `{ messageId, userId, reaction }`  | Reaction added        |
| `ReactionRemoved`       | `{ messageId, userId, reaction }`  | Reaction removed      |

| Method (Client → Server) | Parameters          | Description          |
| ------------------------ | ------------------- | -------------------- |
| `SendMessage`            | `(roomId, content)` | Send message via hub |
| `StartTyping`            | `(roomId)`          | Indicate typing      |
| `StopTyping`             | `(roomId)`          | Stop typing          |
| `JoinRoom`               | `(roomId)`          | Join room group      |
| `LeaveRoom`              | `(roomId)`          | Leave room group     |

---

## Notifications

| Endpoint                                 | Method  | Description                       |
| ---------------------------------------- | ------- | --------------------------------- |
| `/api/v1/notifications/send`             | POST    | Send notification                 |
| `/api/v1/notifications`                  | GET     | List notifications                |
| `/api/v1/notifications/unread-count`     | GET     | Get unread count                  |
| `/api/v1/notifications/:id/read`         | PUT     | Mark one as read                  |
| `/api/v1/notifications/read`             | PUT     | Mark multiple as read             |
| `/api/v1/notifications/read-all`         | PUT     | Mark all as read                  |
| `/api/v1/notifications/:id`              | DELETE  | Delete notification               |
| `/api/v1/notifications/clear`            | DELETE  | Clear all notifications           |
| `/api/v1/notifications/settings`         | PUT     | Update notification settings      |
| `/api/v1/notifications/settings/:userId` | GET     | Get notification settings         |
| `/api/v1/notifications/statistics`       | GET     | Get statistics                    |
| `/api/notifications/stream`              | GET/SSE | **Real-time notification stream** |

### SSE Stream: `/api/notifications/stream`

Pass access token as query param: `?access_token=<token>`

Events: `message` (default) and named `notification` events, both carry a JSON payload.

FE hook: `useNotificationStream` in `src/modules/notifications/hooks/useNotificationStream.ts`

### SignalR Hub: `/hubs/notifications`

| Event (Server → Client) | Payload              | Description              |
| ----------------------- | -------------------- | ------------------------ |
| `NotificationReceived`  | `Notification`       | New notification         |
| `NotificationsCleared`  | `{}`                 | All cleared              |
| `NotificationRead`      | `{ notificationId }` | Notification marked read |

### NotificationType enum (int values — must match exactly)

| Name                     | Value |
| ------------------------ | ----- |
| `TaskAssigned`           | 0     |
| `TaskStatusChanged`      | 1     |
| `TaskCommentAdded`       | 2     |
| `MeetingScheduled`       | 3     |
| `MeetingRescheduled`     | 4     |
| `MeetingReminder`        | 5     |
| `MeetingStarted`         | 6     |
| `TeamInvitation`         | 7     |
| `OrganizationInvitation` | 8     |
| `Mention`                | 9     |
| `PasswordReset`          | 10    |
| `EmailVerification`      | 11    |
| `MessageReceived`        | 12    |
| `FileUploaded`           | 13    |
| `System`                 | 99    |

### NotificationPriority enum (int values)

| Name     | Value |
| -------- | ----- |
| `Low`    | 0     |
| `Medium` | 1     |
| `High`   | 2     |
| `Urgent` | 3     |

> **Warning:** `Normal` does not exist. Use `Medium` (value `1`).

---

## File Storage

| Endpoint                         | Method | Description                       |
| -------------------------------- | ------ | --------------------------------- |
| `/api/v1/files/upload`           | POST   | Upload file (multipart/form-data) |
| `/api/v1/files`                  | GET    | List files                        |
| `/api/v1/files/recent`           | GET    | Recently uploaded files           |
| `/api/v1/files/:id`              | GET    | Get file metadata                 |
| `/api/v1/files/:id`              | PUT    | Update file metadata              |
| `/api/v1/files/:id`              | DELETE | Delete file                       |
| `/api/v1/files/:id/download`     | GET    | Download file                     |
| `/api/v1/files/:id/url`          | GET    | Get presigned URL                 |
| `/api/v1/files/:id/share`        | POST   | Share file                        |
| `/api/v1/files/entity/:type/:id` | GET    | Get files for an entity           |
| `/api/v1/files/statistics`       | GET    | File statistics                   |

**Max upload size:** 50 MB (BE enforces this limit)

---

## Audit Log

| Endpoint                               | Method | Description          |
| -------------------------------------- | ------ | -------------------- |
| `/api/v1/audit`                        | POST   | Log an audit entry   |
| `/api/v1/audit/entities/:type/:id`     | GET    | Get audit for entity |
| `/api/v1/audit/users/:userId/activity` | GET    | User activity log    |
| `/api/v1/audit/search`                 | GET    | Search audit entries |
| `/api/v1/audit/export`                 | GET    | Export audit log     |

---

## Health

| Endpoint        | Description       |
| --------------- | ----------------- |
| `/health`       | Full health check |
| `/health/live`  | Liveness probe    |
| `/health/ready` | Readiness probe   |

---

## GraphQL

**Endpoint:** `POST /graphql`

### Queries

| Operation                                          | Description           |
| -------------------------------------------------- | --------------------- |
| `getTasks(pageNumber, pageSize, status, priority)` | Paginated task list   |
| `getMyTasks(pageNumber, pageSize, status)`         | Current user's tasks  |
| `searchTasks(searchTerm, pageNumber, pageSize)`    | Full-text task search |
| `getUser(id)`                                      | User profile          |
| `getOrganization(id)`                              | Organization data     |
| `getTeam(id)`                                      | Team data             |
| `getMeetings(...)`                                 | List meetings         |
| `getNotifications(...)`                            | List notifications    |

### Mutations

| Operation              | Input Type                   | Description            |
| ---------------------- | ---------------------------- | ---------------------- |
| `createTask`           | `CreateTaskInput!`           | Create a task          |
| `bulkUpdateTaskStatus` | `BulkUpdateTaskStatusInput!` | **Bulk update status** |
| `bulkAssignTasks`      | `BulkAssignTasksInput!`      | **Bulk assign**        |
| `bulkCancelTasks`      | `BulkCancelTasksInput!`      | **Bulk cancel**        |
| `addTaskLabel`         | `AddTaskLabelInput!`         | **Add label to task**  |
| `removeTaskLabel`      | `RemoveTaskLabelInput!`      | **Remove label**       |
| `reorderTaskChecklist` | `ReorderTaskChecklistInput!` | **Reorder checklist**  |

### Subscriptions (WebSocket)

| Operation               | Description        |
| ----------------------- | ------------------ |
| `onTaskUpdated(taskId)` | Task update stream |

---

## Key Enums Summary

| Enum                   | Location                | Values                                                |
| ---------------------- | ----------------------- | ----------------------------------------------------- |
| `TaskStatus`           | `task.types.ts`         | `ToDo`, `InProgress`, `InReview`, `Done`, `Cancelled` |
| `TaskPriority`         | `task.types.ts`         | `Low`, `Medium`, `High`, `Urgent`                     |
| `NotificationType`     | `notification.types.ts` | See Notifications section above                       |
| `NotificationPriority` | `notification.types.ts` | `Low=0`, `Medium=1`, `High=2`, `Urgent=3`             |
| `Reaction`             | `chat.types.ts`         | `ThumbsUp=0..Angry=5`                                 |

---

## FE Module → BE Module Mapping

| FE Module       | BE Module       | Key integration points                              |
| --------------- | --------------- | --------------------------------------------------- |
| `auth`          | `Auth`          | JWT login, refresh, verify-email, password reset    |
| `users`         | `Users`         | Profile CRUD, preferences                           |
| `organizations` | `Organization`  | CRUD, membership, invitations                       |
| `teams`         | `Teams`         | CRUD, membership, lead transfer                     |
| `tasks`         | `Tasks`         | Full CRUD, bulk ops, labels, checklist, attachments |
| `calendar`      | `Calendar`      | Events, attendees, availability                     |
| `meetings`      | `Meetings`      | CRUD, attendees, agenda, start/end                  |
| `chat`          | `Chat`          | Rooms, messages, SignalR hub, pins, threads         |
| `notifications` | `Notifications` | List, read, SignalR hub, SSE stream                 |
| `files`         | `FileStorage`   | Upload, download, share                             |

---

## Common Patterns

### Pagination

All paginated endpoints accept `pageNumber` (1-based) and `pageSize` query params.  
Response wraps `items[]` + `totalCount` + `totalPages` + `pageNumber` + `pageSize`.

### Error responses

BE returns `ProblemDetails`-compatible JSON on errors:

```json
{
  "type": "https://...",
  "title": "Error title",
  "status": 422,
  "detail": "Human readable message",
  "errors": { "field": ["validation message"] }
}
```

### Idempotency

Mutation endpoints creating resources accept an optional `Idempotency-Key` request header to prevent duplicate submissions.

---

_Last updated: synced with BE v1 MVP scope. Bold entries indicate features added or fixed in this sync cycle._
