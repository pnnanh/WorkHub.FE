# WorkHub Frontend Codegen Rules

## 1. Purpose

- Provide deterministic guidance so any engineer or AI assistant can generate production-ready React + TypeScript code that matches the WorkHub architecture and backend contracts.
- These rules complement the Frontend Development Plan and must be followed before submitting a PR or automated scaffold.
- **AI Reference**: Use these rules as the primary source of truth for code generation. Every generated file must comply with sections 2-12 before being considered production-ready.

## 2. Baseline Stack Requirements

1. React 18.3+, TypeScript 5.5+, Vite 5.4+.
2. ESLint + Prettier must pass; prefer strict TypeScript options (`noImplicitAny`, `strictNullChecks`).
3. Use existing project dependencies (react-router, axios, Zustand, React Query, react-hook-form, zod, Tailwind, shadcn/ui) unless an addition is documented.

## 3. Directory & Naming Conventions

1. Feature code lives under `src/modules/<feature>/` with sub-folders:
   - `api/` - API services and client calls
   - `components/` - Feature-specific UI components (reusable within feature)
   - `pages/` - Page-level containers (routed components)
   - `hooks/` - Custom hooks for this feature
   - `types/` - TypeScript interfaces/types specific to feature
   - `validators/` - Zod schemas for form validation
   - `store/` - Feature-level Zustand store (if needed)
   - `signalr/` - Real-time hub connections (optional)
   - `constants.ts` - Feature constants

2. Cross-cutting utilities stay inside `src/core`, `src/shared`, `src/store`, or `src/styles`:
   - `src/core/api/` - Shared HTTP client, GraphQL, SignalR setup
   - `src/core/auth/` - Authentication context and services
   - `src/core/hooks/` - Global hooks (useAuth, useApi, useAccessibility)
   - `src/shared/components/` - Reusable UI components across all features

- `src/store/` - Global Zustand stores (UI, user)

1. **Naming conventions**:
   - Components/Pages: PascalCase (e.g., `TaskList.tsx`, `TaskDetailPage.tsx`)
   - Hooks: camelCase, prefix with `use` (e.g., `useTaskForm.ts`, `useChatMessages.ts`)
   - Utilities/Services: camelCase (e.g., `taskService.ts`, `dateFormatter.ts`)
   - Types: PascalCase (e.g., `Task.ts`, `CreateTaskDTO.ts`)
   - Constants: UPPER_SNAKE_CASE in files (e.g., `TASK_STATUSES.ts`, `API_ENDPOINTS.ts`)
   - Plain assets: kebab-case (e.g., `avatar-placeholder.png`, `delete-icon.svg`)

2. **API file patterns**:
   - Default export Avoid index files for APIs (use explicit imports)
   - Suffix with "Api" for service classes: `TaskApi.ts`, `ChatApi.ts`
   - Named exports for individual functions: `createTask()`, `fetchTasks()`, `updateTask()`
   - Example: `export const fetchTasks = (filter) => api.get('/tasks', { params: filter })`

3. **File organization example**:

   ```text
   src/modules/tasks/
   ├── api/
   │   ├── taskApi.ts           (main API service)
   │   └── taskWebsocket.ts     (optional, if real-time)
   ├── components/
   │   ├── TaskCard.tsx
   │   ├── TaskForm.tsx
   │   └── TaskPriority.tsx
   ├── pages/
   │   ├── TaskListPage.tsx
   │   └── TaskDetailPage.tsx
   ├── hooks/
   │   ├── useTaskForm.ts
   │   ├── useFetchTasks.ts
   │   └── useTaskFilters.ts
   ├── types/
   │   └── task.ts
   ├── validators/
   │   └── taskSchema.ts
   ├── store/
   │   └── taskStore.ts
   ├── constants.ts
   └── index.ts         (barrel export if needed)
   ```

## 4. Component & Hook Standards

### 4.1 Component Structure

```tsx
// Presentational Component Pattern
import React from 'react';
import { Task } from '../types/task';
import { TaskCard } from './TaskCard';

interface TaskListProps {
  tasks: Task[];
  isLoading: boolean;
  onTaskClick: (taskId: string) => void;
  onTaskDelete: (taskId: string) => Promise<void>;
}

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  isLoading,
  onTaskClick,
  onTaskDelete,
}) => {
  if (isLoading) return <div>Loading...</div>;
  if (!tasks.length) return <div>No tasks found</div>;

  return (
    <div className="space-y-2">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onClick={() => onTaskClick(task.id)}
          onDelete={() => onTaskDelete(task.id)}
        />
      ))}
    </div>
  );
};

export default TaskList;
```

### 4.2 Hook Pattern

```tsx
// Custom Hook Pattern
import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { fetchTasks, deleteTask } from '../api/taskApi';
import { Task } from '../types/task';

interface TaskFilters {
  status?: string;
  assignee?: string;
}

export const useFetchTasks = (filters?: TaskFilters) => {
  return useQuery({
    queryKey: ['tasks', filters],
    queryFn: () => fetchTasks(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (taskId: string) => deleteTask(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
};
```

**Rules**:

1. Function components only, defined as `const ComponentName: React.FC<Props> = () => { ... }`.
2. Always type Props interface explicitly; avoid implicit any.
3. Never cause side effects on mount beyond data fetching/subscriptions—use `useEffect` only for queries/subscriptions.
4. Custom hooks must start with `use` and live under the feature's `hooks` directory.
5. Shared UI must be composed from `src/shared/components`; create new primitives there rather than re-implementing per module.
6. Keep components focused: container components fetch/manage data, presentational components receive data via props.
7. Extract long render logic into sub-components to maintain readability.

## 5. State, Data Fetching & Caching

### 5.1 Local State

```tsx
// Use useState for simple component state
const [isOpen, setIsOpen] = useState(false);
const [selectedId, setSelectedId] = useState<string | null>(null);

// Use useReducer for complex state with multiple related fields
const [state, dispatch] = useReducer(reducer, initialState);
```

### 5.2 Global State (Zustand)

```tsx
// src/store/taskStore.ts
import { create } from 'zustand';
import { Task } from '../modules/tasks/types/task';

interface TaskStore {
  selectedTaskId: string | null;
  filters: { status: string };
  setSelectedTask: (id: string | null) => void;
  setFilters: (filters: { status: string }) => void;
}

export const useTaskStore = create<TaskStore>((set) => ({
  selectedTaskId: null,
  filters: { status: 'all' },
  setSelectedTask: (id) => set({ selectedTaskId: id }),
  setFilters: (filters) => set({ filters }),
}));

// Component usage
const selectedId = useTaskStore((state) => state.selectedTaskId);
```

### 5.3 Server Data (React Query)

```tsx
// Query Example
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchTasks, createTask } from '../api/taskApi';

export const useFetchTasks = (filters?: TaskFilters) => {
  return useQuery({
    queryKey: ['tasks', filters], // Unique key for caching
    queryFn: () => fetchTasks(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000,    // 30 minutes (garbage collection time)
    retry: 2,
    enabled: true, // Set false to disable until conditions are met
  });
};

// Mutation Example
export const useCreateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTaskDTO) => createTask(data),
    onSuccess: (newTask) => {
      // Invalidate to refetch
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      // Or update cache directly
      queryClient.setQueryData(['tasks'], (old: Task[]) => [...old, newTask]);
    },
    onError: (error) => {
      console.error('Failed to create task:', error);
    },
  });
};
```

### 5.4 API Service Pattern

```tsx
// src/modules/tasks/api/taskApi.ts
import { apiClient } from '../../../core/api/axios.config';
import { Task, CreateTaskDTO } from '../types/task';
import { TaskFilters } from '../types/taskFilters';

const TASK_API_BASE = '/api/tasks'; // From config/api.config.ts

export const fetchTasks = (filters?: TaskFilters): Promise<Task[]> => {
  return apiClient.get(TASK_API_BASE, { params: filters }).then(res => res.data);
};

export const fetchTaskById = (id: string): Promise<Task> => {
  return apiClient.get(`${TASK_API_BASE}/${id}`).then(res => res.data);
};

export const createTask = (data: CreateTaskDTO): Promise<Task> => {
  return apiClient.post(TASK_API_BASE, data).then(res => res.data);
};

export const updateTask = (id: string, data: Partial<CreateTaskDTO>): Promise<Task> => {
  return apiClient.put(`${TASK_API_BASE}/${id}`, data).then(res => res.data);
};

export const deleteTask = (id: string): Promise<void> => {
  return apiClient.delete(`${TASK_API_BASE}/${id}`);
};
```

**Rules**:

1. Local component state via `useState`/`useReducer`; global client state via Zustand stores inside `src/store`.
2. Server data must use React Query hooks; configure caches with keys formatted as `['feature', params]`.
3. Always provide `staleTime` and `gcTime` for performance optimization.
4. Derive all backend URLs from `config/api.config.ts` and reuse the shared Axios instance defined in `core/api/axios.config.ts` so interceptors fire consistently.
5. Never mutate cache directly unless absolutely necessary; prefer invalidation.
6. Include error handling and retry logic for network resilience.
7. Use descriptive query keys for debugging (e.g., `['tasks', { status: 'active' }]` not `['t', {}]`).

## 6. Forms & Validation

### 6.1 Schema Pattern

```tsx
// src/modules/tasks/validators/taskSchema.ts
import { z } from 'zod';

export const createTaskSchema = z.object({
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title must not exceed 200 characters'),
  description: z
    .string()
    .max(2000, 'Description must not exceed 2000 characters')
    .optional(),
  status: z.enum(['todo', 'in_progress', 'done']),
  priority: z.enum(['low', 'medium', 'high']),
  dueDate: z.coerce.date().optional(),
  assigneeId: z.string().uuid('Invalid assignee ID').optional(),
});

export type CreateTaskDTO = z.infer<typeof createTaskSchema>;
```

### 6.2 Form Component Pattern

```tsx
// src/modules/tasks/components/TaskForm.tsx
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createTaskSchema, CreateTaskDTO } from '../validators/taskSchema';
import { Button } from '../../../shared/components/Button';
import { FormError } from '../../../shared/components/FormError';
import { useCreateTask } from '../hooks/useCreateTask';
import { useTranslation } from 'react-i18next';

interface TaskFormProps {
  onSuccess?: () => void;
}

const TaskForm: React.FC<TaskFormProps> = ({ onSuccess }) => {
  const { t } = useTranslation('tasks');
  const createTaskMutation = useCreateTask();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<CreateTaskDTO>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: '',
      description: '',
      status: 'todo',
      priority: 'medium',
    },
  });

  const onSubmit = async (data: CreateTaskDTO) => {
    try {
      await createTaskMutation.mutateAsync(data);
      reset();
      onSuccess?.();
    } catch (error) {
      console.error('Form submission failed:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label htmlFor="title" className="block text-sm font-medium">
          {t('title')}
        </label>
        <input
          id="title"
          type="text"
          {...register('title')}
          className="mt-1 block w-full rounded border-gray-300"
          aria-label={t('title')}
        />
        {errors.title && <FormError message={errors.title.message} />}
      </div>

      <div>
        <label htmlFor="priority" className="block text-sm font-medium">
          {t('priority')}
        </label>
        <select
          id="priority"
          {...register('priority')}
          className="mt-1 block w-full rounded border-gray-300"
        >
          <option value="low">{t('priority.low')}</option>
          <option value="medium">{t('priority.medium')}</option>
          <option value="high">{t('priority.high')}</option>
        </select>
        {errors.priority && <FormError message={errors.priority.message} />}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting || createTaskMutation.isPending}
        isLoading={isSubmitting}
      >
        {t('create')}
      </Button>

      {createTaskMutation.isError && (
        <FormError message={t('errors.creationFailed')} />
      )}
    </form>
  );
};

export default TaskForm;
```

**Rules**:

1. All forms use `react-hook-form` with `zodResolver`; schemas belong in `modules/<feature>/validators`.
2. Always define and export type from schema: `export type DTO = z.infer<typeof schema>`.
3. Submit handlers must:
   - Handle loading states with `isSubmitting`/`isPending`
   - Display errors via shared `FormError` or toast helpers
   - Reset form state on success: `reset()`
   - Never silently fail
4. Never manipulate DOM directly for validation feedback; rely on form state + Tailwind classes.
5. Include proper ARIA labels for accessibility.
6. Use `handleSubmit()` to prevent default and run validation.
7. Always disable submit button during submission: `disabled={isSubmitting}`.

## 7. Real-Time Features

### 7.1 SignalR Hook Pattern

```tsx
// src/modules/chat/hooks/useChatHub.ts
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../../core/hooks/useAuth';
import { ChatMessage } from '../types/chat';

export const useChatHub = (roomId: string) => {
  const { user } = useAuth();
  const connectionRef = useRef<signalR.HubConnection | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !roomId) return;

    const setupConnection = async () => {
      try {
        const connection = getChatHubConnection(roomId, user.token);

        connection.on('ReceiveMessage', (message: ChatMessage) => {
          setMessages((prev) => [...prev, message]); // Immutable update
        });

        connection.onreconnected(() => setIsConnected(true));
        connection.onreconnecting(() => setIsConnected(false));

        await connection.start();
        setIsConnected(true);
        connectionRef.current = connection;
      } catch (err) {
        setError('Failed to connect');
        console.error(err);
      }
    };

    setupConnection();

    // Cleanup on unmount
    return () => {
      if (connectionRef.current) {
        connectionRef.current.stop();
      }
      setIsConnected(false);
    };
  }, [roomId, user]);

  const sendMessage = async (content: string) => {
    if (!connectionRef.current) return;
    try {
      await connectionRef.current.invoke('SendMessage', {
        roomId,
        content,
        timestamp: new Date(),
      });
    } catch (err) {
      setError('Failed to send message');
      console.error(err);
    }
  };

  return { messages, isConnected, error, sendMessage };
};
```

### 7.2 Component Usage

```tsx
const ChatWindow: React.FC<{ roomId: string }> = ({ roomId }) => {
  const { messages, isConnected, sendMessage } = useChatHub(roomId);

  return (
    <div>
      <div className="flex items-center gap-2">
        <span className={isConnected ? 'bg-green-500' : 'bg-gray-400'} />
        {isConnected ? 'Connected' : 'Disconnected'}
      </div>
      <div className="messages-list">
        {messages.map((msg) => (
          <div key={msg.id}>{msg.content}</div>
        ))}
      </div>
      <form onSubmit={(e) => {
        e.preventDefault();
        // send logic
      }}>
        <input type="text" placeholder="Type message..." />
      </form>
    </div>
  );
};
```

**Rules**:

1. SignalR connections are configured inside `core/api/signalr.config.ts` and wrapped by feature-specific hooks (e.g., `useChatHub`).
2. Real-time hooks must auto-reconnect, expose `isConnected` flags, and clean up subscriptions on unmount.
3. Use immutable updates when appending incoming messages/notifications to local caches: `setMessages(prev => [...prev, newMsg])`.
4. Never accumulate stale message handlers—remove listeners on cleanup.
5. Handle connection failures gracefully with error state.
6. Debounce rapid reconnection attempts when possible.

## 8. Styling, Layout & Theming

### 8.1 Tailwind + shadcn/ui Pattern

```tsx
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Button } from '../../../shared/components/Button';
import { Card } from '../../../shared/components/Card';

interface TaskCardProps {
  task: Task;
  isSelected?: boolean;
  isHighPriority?: boolean;
  onClick: () => void;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  isSelected,
  isHighPriority,
  onClick,
}) => {
  const cardClasses = twMerge(
    clsx(
      'rounded-lg border p-4 cursor-pointer transition-all',
      isSelected && 'border-blue-500 bg-blue-50',
      isHighPriority && 'border-red-300 shadow-md',
      !isSelected && 'border-gray-200 hover:border-gray-300'
    )
  );

  return (
    <Card className={cardClasses} onClick={onClick}>
      <h3 className="font-semibold text-gray-900">{task.title}</h3>
      <p className="mt-1 text-sm text-gray-600">{task.description}</p>
      
      <div className="mt-3 flex gap-2">
        <span className={clsx(
          'px-2 py-1 text-xs font-medium rounded',
          task.priority === 'high' && 'bg-red-100 text-red-800',
          task.priority === 'medium' && 'bg-yellow-100 text-yellow-800',
          task.priority === 'low' && 'bg-green-100 text-green-800',
        )}>
          {task.priority}
        </span>
      </div>
    </Card>
  );
};
```

### 8.2 CSS Variables for Theming

```tsx
// src/styles/themes/light.css
:root {
  --color-primary: #3b82f6;
  --color-primary-light: #dbeafe;
  --color-secondary: #10b981;
  --color-danger: #ef4444;
  --color-background: #ffffff;
  --color-surface: #f9fafb;
  --color-text-primary: #111827;
  --color-text-secondary: #6b7280;
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 2rem;
}

// Usage in component
const StyledDiv = styled.div`
  background-color: var(--color-surface);
  color: var(--color-text-primary);
  padding: var(--spacing-md);
`;
```

### 8.3 Layout Structure

```tsx
// src/shared/components/layout/AppLayout.tsx
const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex h-screen flex-col">
      <header className="border-b bg-white shadow-sm">
        <Header />
      </header>
      <div className="flex flex-1 overflow-hidden">
        <aside className="w-64 border-r bg-gray-50">
          <Sidebar />
        </aside>
        <main className="flex-1 overflow-auto">
          <div className="p-6">{children}</div>
        </main>
      </div>
    </div>
  );
};

// Usage in page
const TaskPage: React.FC = () => {
  return (
    <AppLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Tasks</h1>
        <TaskList />
      </div>
    </AppLayout>
  );
};
```

**Rules**:

1. Tailwind + shadcn/ui are the default; use `clsx` for conditional classes and `twMerge` for safe overrides.
2. Always use `twMerge()` when merging dynamically added Tailwind classes to avoid conflicts.
3. Respect CSS variables defined under `src/styles/themes`; never hard-code colors or spacing.
4. Layout primitives (AppLayout, Sidebar, Header) live under `shared/components/layout` and must wrap all authenticated pages.
5. Use semantic spacing variables: `--spacing-{xs,sm,md,lg,xl}`.
6. Test theme switching and ensure all custom styles adapt to light/dark modes.
7. Prefer Tailwind utilities over custom CSS; only use CSS modules or styled-components for complex animations.

## 9. Accessibility & Internationalization

### 9.1 Internationalization Pattern

```tsx
// public/locales/en/tasks.json
{
  "title": "Tasks",
  "description": "Manage your tasks and stay productive",
  "create": "Create Task",
  "edit": "Edit Task",
  "delete": "Delete Task",
  "priority": "Priority",
  "priority.low": "Low",
  "priority.medium": "Medium",
  "priority.high": "High",
  "errors.creationFailed": "Failed to create task. Please try again.",
  "errors.deletionFailed": "Failed to delete task. Please try again.",
  "success.created": "Task created successfully",
  "success.deleted": "Task deleted successfully"
}

// Component usage
import { useTranslation } from 'react-i18next';

const TaskForm: React.FC = () => {
  const { t } = useTranslation(['tasks', 'common']);
  
  return (
    <form>
      <label htmlFor="title">{t('tasks:title')}</label>
      <input id="title" type="text" />
      <button>{t('tasks:create')}</button>
      {error && <p className="text-red-500">{t('tasks:errors.creationFailed')}</p>}
    </form>
  );
};
```

### 9.2 Accessibility Pattern

```tsx
// ARIA and semantic HTML
const TaskCard: React.FC<TaskCardProps> = ({ task, onDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const { t } = useTranslation('tasks');

  return (
    <article
      className="p-4 border rounded"
      aria-label={`Task: ${task.title}`}
      role="article"
    >
      <h3>{task.title}</h3>
      <p>{task.description}</p>

      <button
        onClick={() => handleDelete(task.id)}
        disabled={isDeleting}
        aria-label={t('delete')}
        title={t('delete')}
        type="button"
      >
        {isDeleting ? 'Deleting...' : 'Delete'}
      </button>
    </article>
  );
};

// Accessible Modal/Dialog
const DeleteConfirmDialog: React.FC<{
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ isOpen, onConfirm, onCancel }) => {
  const { t } = useTranslation('common');

  if (!isOpen) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
      className="fixed inset-0 flex items-center justify-center bg-black/50"
    >
      <div className="bg-white p-6 rounded-lg shadow-lg min-w-96">
        <h2 id="dialog-title" className="text-lg font-bold">
          {t('confirmDelete')}
        </h2>
        <p className="mt-4">{t('deleteWarning')}</p>
        <div className="mt-6 flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded border"
            type="button"
          >
            {t('cancel')}
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded bg-red-500 text-white"
            type="button"
          >
            {t('delete')}
          </button>
        </div>
      </div>
    </div>
  );
};
```

**Rules**:

1. Every interactive element requires ARIA labels or semantic HTML equivalents; align with WCAG 2.1 AA.
2. Strings belong in locale files under `public/locales/<lang>/<feature>.json`; components should grab translations via `react-i18next` hooks.
3. Always use `useTranslation('namespace')` to scope translations to their module.
4. Keyboard navigation must be supported:
   - Use semantic HTML (`<button>`, `<a>`, `<input>`)
   - Add `aria-label` for icon-only buttons
   - Support Escape key to close modals/dialogs
   - Never trap focus without providing explicit escape routes
5. Test with screen readers (NVDA, JAWS) before merging.
6. Use `aria-describedby`, `aria-labelledby` to associate labels with complex components.
7. Never disable form validation feedback for accessibility; always provide context to users.

## 10. Testing & Quality Gates

### 10.1 Unit Test Pattern

```tsx
// src/modules/tasks/hooks/__tests__/useFetchTasks.test.ts
import { renderHook, waitFor } from '@testing-library/react';
import { useQuery } from '@tanstack/react-query';
import { useFetchTasks } from '../useFetchTasks';
import * as taskApi from '../../api/taskApi';

vi.mock('../../api/taskApi');

describe('useFetchTasks', () => {
  it('should fetch tasks successfully', async () => {
    const mockTasks = [{ id: '1', title: 'Test' }];
    vi.spyOn(taskApi, 'fetchTasks').mockResolvedValue(mockTasks);

    const { result } = renderHook(() => useFetchTasks());

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(mockTasks);
  });

  it('should handle fetch error', async () => {
    const error = new Error('Network error');
    vi.spyOn(taskApi, 'fetchTasks').mockRejectedValue(error);

    const { result } = renderHook(() => useFetchTasks());

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});
```

### 10.2 Component Test Pattern

```tsx
// src/modules/tasks/components/__tests__/TaskForm.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import TaskForm from '../TaskForm';

vi.mock('../../hooks/useCreateTask');

describe('TaskForm', () => {
  const queryClient = new QueryClient();

  it('should submit form with valid data', async () => {
    const user = userEvent.setup();
    render(
      <QueryClientProvider client={queryClient}>
        <TaskForm onSuccess={vi.fn()} />
      </QueryClientProvider>
    );

    await user.type(screen.getByLabelText('Title'), 'New Task');
    await user.click(screen.getByText('Create'));

    await waitFor(() => {
      expect(screen.getByText('Create')).not.toBeDisabled();
    });
  });

  it('should show validation errors', async () => {
    const user = userEvent.setup();
    render(
      <QueryClientProvider client={queryClient}>
        <TaskForm />
      </QueryClientProvider>
    );

    await user.click(screen.getByText('Create'));

    await waitFor(() => {
      expect(screen.getByText(/title must be at least 3 characters/i)).toBeInTheDocument();
    });
  });
});
```

**Rules**:

1. Add unit tests for hooks/utilities when logic branches exist; place them next to the source file using `*.test.ts(x)` naming.
2. Use `vitest` for unit tests and `@testing-library/react` for component tests.
3. Mock API calls and external dependencies; never make real network requests in tests.
4. Test both success and error paths; verify UI updates accordingly.
5. Critical flows (auth, tasks CRUD, chat messaging) must include integration tests.
6. Add test IDs to components that will be targeted by e2e tests: `data-testid="submit-btn"`.
7. Before merging, run:

   ```bash
   npm run lint    # ESLint + Prettier
   npm run test    # Vitest
   npm run build   # Vite build (catch TypeScript errors)
   ```

8. Document any deviations or skipped tests in the PR description with reasoning.

## 11. Error Handling & User Feedback

### 11.1 API Error Handling

```tsx
// src/core/api/axios.config.ts - global interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized - redirect to login
      logout();
      window.location.href = '/auth/login';
    } else if (error.response?.status === 403) {
      // Handle forbidden
      showToast('You do not have permission', 'error');
    } else if (error.response?.status >= 500) {
      // Handle server error
      showToast('Server error. Please try again later.', 'error');
    }
    return Promise.reject(error);
  }
);
```

### 11.2 Component Error Handling

```tsx
// Error Boundary Pattern
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class TaskErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Task error:', error, errorInfo);
    // Report to monitoring service
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 rounded bg-red-50 border border-red-200">
          <h3 className="text-red-900 font-bold">Something went wrong</h3>
          <p className="text-red-800">{this.state.error?.message}</p>
          <button onClick={() => window.location.reload()}>Reload</button>
        </div>
      );
    }

    return this.props.children;
  }
}

// Usage
<TaskErrorBoundary>
  <TaskList />
</TaskErrorBoundary>
```

### 11.3 Async Operation Error Handling

```tsx
const handleTaskDelete = async (taskId: string) => {
  try {
    setIsDeleting(true);
    await deleteTaskMutation.mutateAsync(taskId);
    toast.success(t('tasks:success.deleted'));
  } catch (error) {
    if (error instanceof AxiosError) {
      if (error.response?.status === 404) {
        toast.error(t('tasks:errors.notFound'));
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error(t('tasks:errors.deletionFailed'));
      }
    } else {
      toast.error(t('common:errors.unexpected'));
    }
    console.error('Delete failed:', error);
  } finally {
    setIsDeleting(false);
  }
};
```

**Rules**:

1. Always wrap async operations in try-catch.
2. Handle different error types (network, server, validation).
3. Provide user-friendly error messages via toast notifications or error boundaries.
4. Never expose internal error details to users; log full errors server-side.
5. Implement retry logic for transient failures (network timeouts).
6. Display loading states during operations; prevent double-submission.
7. Use Error Boundaries for component-tree errors as last resort.

## 12. Performance Optimization

### 12.1 Memoization Pattern

```tsx
// useMemo for expensive computations
const filteredTasks = useMemo(
  () => tasks.filter(task => task.status === selectedStatus),
  [tasks, selectedStatus]
);

// React.memo for expensive renders
interface TaskItemProps {
  task: Task;
  onClick: (id: string) => void;
}

const TaskItem = React.memo<TaskItemProps>(
  ({ task, onClick }) => {
    return <div onClick={() => onClick(task.id)}>{task.title}</div>;
  },
  (prevProps, nextProps) => prevProps.task.id === nextProps.task.id
);
```

### 12.2 Code Splitting & Lazy Loading

```tsx
// Lazy load feature modules
const TasksModule = lazy(() => import('../modules/tasks/pages/TaskListPage'));
const ChatModule = lazy(() => import('../modules/chat/pages/ChatPage'));

// Route with Suspense
<Suspense fallback={<LoadingSpinner />}>
  <Routes>
    <Route path="/tasks" element={<TasksModule />} />
    <Route path="/chat" element={<ChatModule />} />
  </Routes>
</Suspense>
```

### 12.3 Query Optimization

```tsx
const useFetchTasks = (filters?: TaskFilters) => {
  return useQuery({
    queryKey: ['tasks', filters],
    queryFn: () => fetchTasks(filters),
    staleTime: 5 * 60 * 1000,      // Cache for 5 minutes
    gcTime: 30 * 60 * 1000,         // Keep for 30 minutes after becoming inactive
    placeholderData: keepPreviousData, // Show previous data while fetching new
  });
};
```

**Rules**:

1. Use `React.memo()` for components that receive the same props frequently.
2. Use `useMemo()` to prevent expensive recalculations; be cautious of memo dependencies.
3. Lazy load route components with `React.lazy()` + `Suspense`.
4. Optimize query caching: set appropriate `staleTime` and `gcTime`.
5. Use `keepPreviousData` for smoother UX during filter changes.
6. Avoid inline object/function creation in render; move to component level or memoize.
7. Profile with React DevTools Profiler before optimizing; avoid premature optimization.

## 13. TypeScript Best Practices

### 13.1 Type Patterns

```tsx
// Strict typing for API responses
interface TaskResponse {
  id: string;
  title: string;
  priority: 'low' | 'medium' | 'high'; // Use unions instead of enums
  createdAt: string; // ISO 8601 format
  updatedAt: string;
}

// Utility types for common patterns
type TaskDTO = Omit<TaskResponse, 'id' | 'createdAt' | 'updatedAt'>;
type PartialTask = Partial<TaskResponse>;
type TaskStatus = TaskResponse['priority']; // Extract literal types

// Generic hooks
const useFetch = <T,>(key: string, fn: () => Promise<T>) => {
  return useQuery<T>({
    queryKey: [key],
    queryFn: fn,
  });
};
```

### 13.2 Conditional Types

```tsx
// Type-safe API parameters
type APIMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

type RequiresBody<M extends APIMethod> = 
  M extends 'GET' | 'DELETE' ? false : true;

function apiCall<M extends APIMethod>(
  method: M,
  url: string,
  ...[body]: RequiresBody<M> extends true 
    ? [data: Record<string, any>] 
    : [data?: undefined]
) {
  // Implementation
}
```

### 13.3 Branded Types for Validation

```tsx
// Create distinct types to prevent accidental mixing
type TaskId = string & { readonly __brand: 'TaskId' };

const createTaskId = (id: string): TaskId => id as TaskId;

// Now these won't compile without explicit conversion
const createTask = (taskId: TaskId) => { /* ... */ };
const regularString = 'some-id';
createTask(regularString); // ❌ TypeScript error
createTask(createTaskId(regularString)); // ✅ OK
```

**Rules**:

1. Enable strict mode in `tsconfig.json`: `"strict": true`.
2. Avoid `any`; use `unknown` with type guards instead.
3. Use union types (`'low' | 'medium' | 'high'`) instead of enums for literal values.
4. Leverage utility types: `Partial<T>`, `Omit<T, K>`, `Pick<T, K>`, `Record<K, T>`.
5. Use function overloads for complex conditional logic.
6. Export types alongside implementations for reusability.
7. Add `// @ts-expect-error` comments _only_ with clear justification.

## 14. Environment Configuration & Constants

### 14.1 Environment Variables

```tsx
// .env.local (never commit)
VITE_API_BASE_URL=http://localhost:5000
VITE_GRAPHQL_ENDPOINT=http://localhost:5000/graphql
VITE_SIGNALR_HUB_URL=http://localhost:5000/signalr
VITE_APP_ENV=development

// src/config/app.config.ts
export const appConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL,
  graphqlEndpoint: import.meta.env.VITE_GRAPHQL_ENDPOINT,
  signalrHubUrl: import.meta.env.VITE_SIGNALR_HUB_URL,
  env: import.meta.env.VITE_APP_ENV as 'development' | 'staging' | 'production',
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
};

// Component usage
const response = await fetch(`${appConfig.apiBaseUrl}/api/tasks`);
```

### 14.2 Feature Constants

```tsx
// src/modules/tasks/constants.ts
export const TASK_STATUSES = {
  TODO: 'todo',
  IN_PROGRESS: 'in_progress',
  DONE: 'done',
} as const;

export const TASK_PRIORITIES = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
} as const;

export const TASK_SORT_OPTIONS = [
  { label: 'Created Date', value: 'createdAt' },
  { label: 'Priority', value: 'priority' },
  { label: 'Due Date', value: 'dueDate' },
] as const;

// Type inference from constants
type TaskStatus = typeof TASK_STATUSES[keyof typeof TASK_STATUSES];
```

**Rules**:

1. Never commit `.env.local`; document `.env.example` with safe defaults.
2. Prefix environment variables with `VITE_` to ensure they're bundled.
3. Type-check environment variables at startup; fail fast if required vars are missing.
4. Store feature-specific constants in `constants.ts` within the feature module.
5. Use `as const` for enums to enable TypeScript type inference.
6. Don't hardcode URLs, API keys, or timeouts; always centralize them.

## 15. Common Patterns & Anti-Patterns

### 15.1 ✅ DO Pattern

```tsx
// ✅ Proper React Query hook with error handling
const useFetchTasks = () => {
  return useQuery({
    queryKey: ['tasks'],
    queryFn: () => fetchTasks(),
    staleTime: 5 * 60 * 1000,
  });
};

// ✅ Memoize callback to prevent unnecessary renders
const TaskList: React.FC = () => {
  const handleDelete = useCallback((id: string) => {
    deleteMutation.mutate(id);
  }, [deleteMutation]);

  return <TaskItem onDelete={handleDelete} />;
};

// ✅ Proper form reset after submission
const handleSubmit = async (data) => {
  await createMutation.mutateAsync(data);
  reset(); // Clear form state
};
```

### 15.2 ❌ DON'T Pattern

```tsx
// ❌ Fetching in useEffect with no dependency array
useEffect(() => {
  fetchTasks(); // This runs on every render!
});

// ❌ Mutating state directly
setTasks([...tasks, newTask]); // OK, but better with React Query
tasks.push(newTask); // ❌ Direct mutation

// ❌ Inline component definition (causes remount)
const MyComponent = () => {
  const InlineComponent = () => <div>Bad!</div>;
  return <InlineComponent />; // Remounts on every render
};

// ❌ Not handling error state
const { data, isLoading } = useQuery({
  queryKey: ['tasks'],
  queryFn: fetchTasks,
  // ❌ What about errors?
});

// ❌ Hardcoded strings (breaks i18n)
return <div>Task Created</div>; // ❌ Not translated
return <div>{t('tasks:success.created')}</div>; // ✅ Correct
```

**Common Mistakes to Avoid**:

1. Forgetting to clean up subscriptions/timers in `useEffect`.
2. Creating new objects/arrays as default props (breaks React.memo).
3. Not handling loading/error states in queries.
4. Using index as React `key` in lists (causes re-render bugs).
5. Mixing multiple state management strategies (stores + React Query + local state).
6. Not resetting form state after successful submission.
7. Ignoring accessibility requirements until the end.

## 16. Delivery Checklist for Generated Code

- [ ] Files placed in the correct module folders with Pascal/camel naming conventions.
- [ ] Types, validators, and API contracts align with the backend DTOs documented in `docs/modules/*`.
- [ ] State managed through approved hooks/stores; no direct mutation of React Query caches.
- [ ] UI matches the WorkHub component library and theme tokens; Tailwind + shadcn/ui used consistently.
- [ ] Forms validated with Zod + react-hook-form and expose loading/error feedback.
- [ ] All async operations wrapped in try-catch with proper error handling and user-facing messages.
- [ ] Real-time connections (SignalR) cleaned up properly in useEffect cleanup.
- [ ] Translations and accessibility labels supplied for all user-facing text and interactive elements.
- [ ] Tests or at least test stubs added when logic branches exist; critical paths have coverage.
- [ ] ESLint, Prettier, TypeScript strict mode passing: `npm run lint && npm run test && npm run build`.
- [ ] React Query cache invalidation strategy documented if custom mutations exist.
- [ ] Environment variables used for all external URLs/endpoints (no hardcoded values).
- [ ] Performance optimizations applied: memoization for expensive renders, lazy loading for routes.
- [ ] Default exports avoided for shared modules; named exports preferred for tree-shaking.

**Pre-Merge Steps**:

1. Run `npm run lint` - ESLint + Prettier validation
2. Run `npm run test` - Vitest unit tests
3. Run `npm run build` - Vite build and TypeScript strict check
4. Manual testing in browser with Network tab open (check for failed requests)
5. Verify in multiple locales if i18n was used
6. Test with screen reader if accessibility features were added
7. Document any deviations or known issues in the PR description

Apply these rules whenever creating scaffolding, writing specs for AI code generation, or reviewing automated output. **For AI assistants**: Use sections 1-15 as the primary reference; validate all output against section 16 before delivery.

## 17. Theme Color Checklist (PR Gate)

Use this checklist for every PR that touches UI files (`*.tsx`, `*.ts`, `*.css`).

### 17.1 Required Rules

- [ ] Do not introduce hard-coded palette utilities for neutral/info colors: avoid `text-gray-*`, `text-slate-*`, `bg-white`, `bg-gray-*`, `bg-slate-*`, `border-gray-*`, `border-slate-*`, `ring-blue-*`, `ring-indigo-*`.
- [ ] Prefer semantic theme tokens for base surfaces and text: `bg-background`, `bg-card`, `bg-muted`, `text-foreground`, `text-muted-foreground`, `border-border`, `focus:ring-ring`.
- [ ] Keep semantic distinction for business states (status, priority, severity): use `Badge` `variant` or `color` mapping instead of ad-hoc inline class maps when possible.
- [ ] Destructive/warning/success states must stay visually distinct from neutral state.
- [ ] If a special accent color is necessary, document the reason in the PR description.

### 17.2 Mandatory Pre-PR Scan

Run this search before opening or updating a PR:

```bash
rg -n "(text|bg|border|divide|ring)-(gray|slate|blue|indigo)-(50|100|200|300|400|500|600|700|800|900)" src/modules
```

Expected result:

- No matches for newly changed code.
- If matches are intentionally kept (rare), list file paths and rationale in the PR.

### 17.3 Review Notes Template

Copy into PR description when UI is changed:

```md
### Theme Color Compliance
- [ ] I used semantic theme tokens for base UI colors.
- [ ] Status/priority colors remain semantically distinct.
- [ ] I ran the hard-coded color scan and reviewed all hits.
- [ ] I documented any intentional exceptions.
```
