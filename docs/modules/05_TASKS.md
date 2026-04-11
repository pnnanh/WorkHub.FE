# Tasks Module (Frontend Business Logic)

## 1. Scope and Responsibility

Tasks module is the largest work-management surface in frontend:

- Task list, task detail, and my tasks views
- Assignment and status transitions
- Comments, checklist, reminders, attachments, history
- Search, overdue tracking, and statistics

## 2. Route Mapping and Access

- `/tasks`
- `/tasks/my-tasks`
- `/tasks/:id`
All routes are authenticated.

## 3. Real Code Map

- API: `src/modules/tasks/api/tasks.api.ts`, `tasks.graphql.ts`
- Pages: `TasksPage.tsx`, `TaskDetailPage.tsx`, `MyTasksPage.tsx`
- Components: `TaskList`, `TaskCard`, `TaskForm`, `TaskComments`, `Checklist`, `ChecklistItem`, `TaskReminder`, `TaskAttachments`, `TaskHistory`, `EditCommentModal`
- Hooks: `useTasks`, `useTask`, `useTaskMutations`, `useTaskStatistics`, `useOverdueTasks`, `useTaskHistory`, `useTaskAttachments`, `useTasksGraphQL`
- Types: `task.types.ts`
- Validators: `task.validators.ts`

## 4. API Surface Used by Frontend

From `tasks.api.ts`:

- CRUD: `createTask`, `updateTask`, `getTask`, `listTasks`
- Assignment/status: `assignTask`, `unassignTask`, `changeTaskStatus`, `completeTask`
- Comments: `addComment`, `getComments`, `updateComment`, `deleteComment`
- Checklist: `addChecklistItem`, `toggleChecklistItem`, `deleteChecklistItem`
- Reminder: `addReminder`, `deleteReminder`
- Search/reporting: `searchTasks`, `getOverdueTasks`, `getTaskStatistics`, `getTaskHistory`
- Utility: `duplicateTask`, `getTaskAttachments`, `addTaskAttachment`

## 5. GraphQL Surface

From `tasks.graphql.ts`:

- Queries: `GET_TASKS`, `GET_MY_TASKS`, `SEARCH_TASKS`
- Mutation: `CREATE_TASK`
- Subscription: `ON_TASK_UPDATED`

## 6. Business Rules in Frontend

- Task detail page composes many subdomains (comments/checklist/attachments/history)
- Query key design must separate list filters from detail cache
- Status and assignment mutations should patch or invalidate both list and detail data
- My Tasks route should apply user-scoped filtering without duplicating shared list logic

## 7. Query Key Conventions

From `src/modules/tasks/hooks/*`:

```typescript
['tasks', params]                      // List tasks with filters
['tasks', 'overdue']                   // Overdue tasks
['task', id]                           // Task detail
['task-attachments', taskId]           // Task attachments
['task-history', taskId]               // Task history/audit
['task-statistics', orgId, teamId]     // Task statistics
```

**Reasoning**:

- Separate keys for detail vs sub-resources (attachments, history)
- Special list variant for overdue tasks
- Statistics scoped by organization and team
- Comments embedded in task detail or separate query (implementation-specific)

## 8. Cache Invalidation Strategy

From `src/modules/tasks/hooks/useTaskMutations.ts`:

**Mutation → Invalidation Matrix**:

- `createTask()` → invalidate `['tasks']`
- `updateTask(id)` → invalidate `['task', id]`, `['tasks']`
- `deleteTask(id)` → invalidate `['tasks']`
- `assignTask(id)` / `unassignTask(id)` → invalidate `['task', id]`, `['tasks']`
- `changeTaskStatus(taskId)` → invalidate `['task', taskId]`
- `completeTask(taskId)` → invalidate `['task', taskId]`
- `addComment(taskId)` → invalidate `['task', taskId]`
- `updateComment(taskId)` → invalidate `['task', taskId]`
- `deleteComment(taskId)` → invalidate `['task', taskId]`
- `addChecklistItem(taskId)` → invalidate `['task', taskId]`
- `toggleChecklistItem(taskId)` → invalidate `['task', taskId]`
- `deleteChecklistItem(taskId)` → invalidate `['task', taskId]`
- `addReminder(taskId)` → invalidate `['task', taskId]`
- `deleteReminder(taskId)` → invalidate `['task', taskId]`
- `addTaskAttachment(taskId)` → invalidate `['task', taskId]`, `['task-attachments', taskId]`
- `duplicateTask()` → invalidate `['tasks']`

**Reasoning**:

- Most task operations invalidate detail + list (assignment/status affect list sorting)
- Comment/checklist/reminder operations only invalidate detail (embedded data)
- Attachment operations invalidate both detail and attachment sub-collection
- Duplicate creates new task, so invalidate list

## 9. Error Handling

Uses standard `src/core/utils/error.utils.ts`:

**Common Error Scenarios**:

- **404 Not Found**: Task doesn't exist → Show "Task not found"
- **403 Forbidden**: Not assigned or insufficient permissions → Show "You don't have permission to edit this task"
- **400 Validation Error**: Invalid data → Show field-specific errors (e.g., "Due date must be in the future")
- **409 Conflict**: Cannot delete (task has dependencies) → Show backend message
- **Network Error**: Connection lost → Show "Unable to load tasks"

**Error Display**:

- Task form: Inline validation errors below fields
- Task actions (assign, status change): Toast notifications
- Comment/checklist: Inline error messages
- Attachment upload: Progress bar + error state

**Error Recovery**:

- Retry button on network errors
- Form preserves input on validation errors
- Failed uploads can be retried
- Optimistic updates rollback on error

## 10. i18n Namespace

- `public/locales/en/tasks.json`
- `public/locales/vi/tasks.json`
