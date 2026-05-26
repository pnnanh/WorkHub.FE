# WorkHub.FE — Business Flows

**Document Version:** 1.0  
**Scope:** Key user journeys end-to-end, from UI interaction through state management to backend

---

## 1. Flow Index

| #   | Flow                               | Modules Involved |
| --- | ---------------------------------- | ---------------- |
| 1   | User Login & Session Restore       | auth, core/auth  |
| 2   | Task Creation                      | tasks            |
| 3   | Chat Message Send & Receive        | chat             |
| 4   | File Upload                        | files-storage    |
| 5   | Organization Invitation Accept     | organizations    |
| 6   | Real-time Notification Delivery    | notifications    |
| 7   | Bulk Task Operations               | tasks            |
| 8   | Calendar Event with Conflict Check | calendar         |
| 9   | Admin User Management              | users, admin     |
| 10  | Task Checklist Reorder (DnD)       | tasks            |

---

## 2. Flow 1: User Login & Session Restore

### 2.1 Login

**Trigger:** User submits login form at `/login`  
**Source:** `modules/auth/pages/LoginPage.tsx` + `core/auth/auth.context.tsx`

```
1. User enters email + password
2. react-hook-form validates against zod schema (client-side)
3. If valid: call useAuth().login(email, password)
4. AuthService.login():
   a. POST /api/v1/auth/login
   b. Response: { accessToken, refreshToken, user }
   c. tokenStore.setAccessToken(accessToken)    — in-memory
   d. localStorage.set('workhub_refresh_token') — persisted
   e. GET /api/v1/users/me                      — fetch full profile
5. AuthContext state: { user, isAuthenticated: true, isLoading: false }
6. PrivateRoute evaluates: isAuthenticated=true
7. Navigate to state.from?.pathname || '/dashboard'
8. DashboardPage mounts and fires 6 parallel queries
```

### 2.2 Session Restore (Page Reload)

```
1. Browser reload → main.tsx → React.createRoot
2. AuthProvider mounts, checks: !!localStorage.get('workhub_refresh_token')
3. If token found: isLoading=true → PrivateRoute shows spinner
4. POST /auth/refresh with stored refresh token
5. New accessToken → tokenStore.setAccessToken()
6. GET /users/me → user profile
7. isAuthenticated=true, isLoading=false
8. Page that was being visited re-renders with auth context
```

---

## 3. Flow 2: Task Creation

**Trigger:** User clicks "Create Task" button on `TasksPage` or `DashboardPage`  
**Source:** `modules/tasks/hooks/useTaskMutations.ts` + `modules/tasks/api/`

```
1. useTasksPageState.isCreateModalOpen = true
2. Create task modal renders with react-hook-form + zod schema
3. User fills: title, description, assignee, priority, due date, labels
4. Form submission:
   a. zod schema validates all fields
   b. Calls useTaskMutations.createTask(formData)
5. useTaskMutations.createTask:
   a. POST /api/v1/tasks { title, description, ... }
   b. Response: ApiResponse<Task>
6. onSuccess:
   a. queryClient.invalidateQueries(taskKeys.all())
   b. queryClient.invalidateQueries(taskKeys.statistics())
   c. Close modal: isCreateModalOpen = false
   d. Toast notification: "Task created"
7. TasksPage re-renders with updated task list
8. Dashboard statistics widget updates (via invalidated statistics query)
```

---

## 4. Flow 3: Chat Message Send & Receive

**Source:** `modules/chat/hooks/useChatHub.ts`, `useChatMutations.ts`

### 4.1 Sending a Message

```
1. User types in ChatComposer component
2. Typing indicator: chatHub.notifyTyping(roomId) debounced
3. User submits message (Enter or button)
4. useChatMutations.sendMessage(roomId, content):
   a. POST /api/v1/chat/messages { roomId, content }
   b. OR: chatHub.sendMessage(roomId, content) via SignalR
5. Message optimistically added to local state (optional)
6. Server broadcasts ReceiveMessage to all room members
```

### 4.2 Receiving a Message

```
1. SignalR chatHub fires 'ReceiveMessage' (or 'NewMessage' alias)
2. useChatHub handler:
   a. Normalizes PascalCase payload → camelCase
   b. dispatch({ type: 'ADD_MESSAGE', payload: message })
3. useReducer state updates: messages array grows
4. ChatMessageList component re-renders with new message
5. Scroll-to-bottom triggered if user was at bottom
```

### 4.3 Typing Indicators

```
1. User starts typing → chatHub.notifyTyping(roomId) [debounced]
2. Server broadcasts UserTyping to room members
3. useChatHub handler: dispatch({ type: 'SET_TYPING', { userId, roomId } })
4. ChatComposer shows "Alice is typing..."
5. 4-second auto-clear timeout set
6. User stops → chatHub.stopTyping(roomId)
7. StopTyping event → dispatch({ type: 'CLEAR_TYPING', { userId } })
   — or auto-clears after 4 seconds
```

### 4.4 Room Join / Reconnect

```
1. useChatHub mounts (roomId changes or initial mount)
2. chatHub.start() if not already connected
3. chatHub.joinRoom(roomId)
4. Hub adds roomId to joinedRooms Set
5. On reconnect: chatHub iterates joinedRooms → re-joins all
6. Missing messages during disconnect: fetch via useChatMessages pagination
```

---

## 5. Flow 5: Organization Invitation Accept

**Trigger:** User clicks email invitation link → `/invitations/:orgId/:inviteId`  
**Source:** `modules/organizations/pages/InvitationResponsePage.tsx`

```
1. Email link navigates to /invitations/{orgId}/{inviteId}
2. PrivateRoute checks isAuthenticated:
   a. Not authenticated → Navigate to /login state.from = invitation URL
   b. User logs in → Navigate back to invitation URL
3. InvitationResponsePage mounts:
   a. GET /organizations/{orgId}/invitations/{inviteId} — fetch invitation details
   b. Display: org name, inviter name, role, expiry
4. User clicks Accept:
   a. POST /organizations/{orgId}/invitations/{inviteId}/respond { accepted: true }
   b. onSuccess: invalidate org queries + user org list
   c. Navigate to /organizations/{orgId}
5. User clicks Decline:
   a. POST .../respond { accepted: false }
   b. Navigate to /dashboard
```

---

## 6. Flow 6: Real-time Notification Delivery

**Source:** `modules/notifications/signalr/notification.hub.ts`, `modules/notifications/hooks/useNotificationHub.ts`

```
1. App loads, AuthProvider resolves user
2. useNotificationHub mounts (reads userStore.profile?.id)
3. If userId available:
   a. notificationHub.start()
   b. notificationHub.joinUserGroup(userId)
4. Backend event occurs (e.g., task assigned to user)
5. Server sends NotificationReceived via SignalR to user's group
6. notificationHub fires 'NotificationReceived' event
7. useNotificationHub handler:
   a. queryClient.invalidateQueries({ queryKey: notificationKeys.all() })
8. Any mounted notification queries (NotificationCenter, Sidebar badge) refetch
9. Sidebar unread count badge updates
10. If NotificationCenter is open: list refreshes with new notification
11. react-hot-toast may show a toast notification (depending on settings)
```

---

## 7. Flow 7: Bulk Task Operations

**Trigger:** User selects multiple tasks on `TasksPage` and applies bulk action  
**Source:** `modules/tasks/hooks/useTaskMutations.ts`

```
1. User selects tasks (checkbox multi-select)
2. Bulk action toolbar appears: Change Status | Assign | Cancel | Delete
3. User selects action + parameters (e.g., status=Done)
4. useTaskMutations.bulkUpdateStatus({ taskIds, status }):
   a. POST /tasks/bulk/status { taskIds: [...], status: 'Done' }
5. onSuccess:
   a. queryClient.invalidateQueries(taskKeys.all())
   b. queryClient.invalidateQueries(taskKeys.statistics())
6. Task list refetches showing updated statuses
7. Dashboard statistics update
8. Deselect all tasks
```

---

## 8. Flow 8: Calendar Event with Conflict Check

**Trigger:** User creates a new calendar event  
**Source:** `modules/calendar/hooks/`

```
1. User opens event creation modal on CalendarPage
2. User fills: title, date, start time, end time, attendees
3. On date/time change:
   a. POST /calendar/conflict-check { userId, startTime, endTime }
   b. If conflicts found: display warning "Alice has a meeting at this time"
4. Alternatively: GET /calendar/suggest-times { attendees, duration }
   a. Returns available time slots
5. User confirms or adjusts time
6. Submit: POST /calendar/events { ... }
7. queryClient.invalidateQueries(['calendar'])
8. CalendarPage re-renders with new event
```

---

## 9. Flow 9: Admin User Management

**Trigger:** Admin navigates to `/users`  
**Source:** `modules/users/pages/UsersListPage.tsx`

```
1. PrivateRoute checks: isAuthenticated=true AND roles.includes('Admin')
2. If not admin → Navigate to /403
3. UsersListPage mounts:
   a. GET /users (paginated list)
   b. Display: name, email, role, status, last active
4. Admin selects user → /users/:id (UserDetailPage)
5. UserDetailPage:
   a. GET /users/{id} — full profile
   b. GET /users/{id}/profile
6. Admin actions available:
   a. Deactivate: POST /users/deactivate { userId }
   b. Suspend: POST /users/suspend { userId }
   c. Reactivate: POST /users/activate { userId }
7. Each action:
   a. Calls respective API
   b. Invalidates user queries
   c. Updates user status in list
```

---

## 10. Flow 10: Task Checklist Reorder (Drag & Drop)

**Trigger:** User drags checklist item on `TaskDetailPage`  
**Source:** `modules/tasks/components/` (using @dnd-kit)

```
1. TaskDetailPage shows task checklist
2. User drags a checklist item to new position
3. @dnd-kit fires onDragEnd event with { active, over }
4. Local state optimistically reorders items
5. useTaskMutations.reorderChecklist({ taskId, items: reorderedItems }):
   a. PUT /tasks/{taskId}/checklist with new order
6. onSuccess: queryClient.invalidateQueries(taskKeys.detail(taskId))
7. onError: local state reverts to original order
   a. Toast: "Failed to save order"
```

---

## 11. Flow 11: File Upload

**Trigger:** User uploads file on `FilesPage` or as task attachment  
**Source:** `modules/files-storage/hooks/`

```
1. User selects file (file input or drag-drop)
2. Client-side validation:
   a. File size ≤ 50MB (APP_CONFIG.MAX_FILE_SIZE)
   b. File type allowed
3. POST /files/upload (multipart/form-data)
   a. Axios shows upload progress (onUploadProgress callback)
4. Response: { id, name, size, url, ... }
5. queryClient.invalidateQueries(['files'])
6. File appears in list
7. If task attachment: queryClient.invalidateQueries(taskKeys.attachments(taskId))
```

---

## 12. Flow 12: Meeting Response (Accept/Decline)

**Trigger:** User clicks Accept/Decline on a meeting invitation  
**Source:** `modules/meetings/hooks/`

```
1. User sees meeting invitation in MeetingsPage or notification
2. Click Accept:
   a. POST /meetings/{id}/respond { response: 'Accepted' }
   b. queryClient.invalidateQueries(['meetings'])
   c. Meeting shows as "Accepted" in list
3. Click Decline:
   a. POST /meetings/{id}/respond { response: 'Declined' }
   b. Calendar event removed from user's calendar view
```

---

## 13. Flow 13: Theme Toggle (Dark Mode)

**Trigger:** User toggles dark mode in settings or header  
**Source:** `App.tsx` + `uiStore` (Zustand)

```
1. User clicks theme toggle
2. uiStore.setTheme('dark' | 'light')
3. App.tsx useEffect fires:
   document.documentElement.classList.toggle('dark', theme === 'dark')
4. Tailwind CSS dark: variant classes activate/deactivate
5. PreferencesSync may persist theme to server:
   a. PUT /users/preferences { theme: 'dark' }
   b. queryClient.invalidateQueries(['preferences'])
6. On next session: preferences loaded → uiStore hydrated with saved theme
```
