# 💻 Development Guide

Complete guide for daily development in WorkHub Frontend.

**Last Updated:** March 2026

---

## 📋 Table of Contents

1. [Development Workflow](#development-workflow)
2. [Code Style Guide](#code-style-guide)
3. [Component Guidelines](#component-guidelines)
4. [Form Handling](#form-handling)
5. [API Integration](#api-integration)
6. [State Management](#state-management)
7. [Real-time Features](#real-time-features)
8. [Internationalization](#internationalization)
9. [Testing](#testing)
10. [Error Handling](#error-handling)

---

## 💼 Development Workflow

### Daily Development Process

```mermaid
graph LR
    A[Pick Task] --> B[Create Branch]
    B --> C[Code]
    C --> D[Test]
    D --> E{Pass?}
    E -->|No| C
    E -->|Yes| F[Lint]
    F --> G{Pass?}
    G -->|No| C
    G -->|Yes| H[Commit]
    H --> I[Push]
    I --> J[Create PR]
    J --> K[Code Review]
    K --> L{Approved?}
    L -->|No| C
    L -->|Yes| M[Merge]
```

### Step 1: Pick a Task

1. Check project board / Jira / Issues
2. Assign task to yourself
3. Read requirements thoroughly
4. Ask questions if unclear

### Step 2: Create Feature Branch

```bash
# Ensure main is up to date
git checkout main
git pull origin main

# Create feature branch
git checkout -b feature/add-task-filters

# Branch naming conventions:
# feature/description  - New feature
# fix/description      - Bug fix
# refactor/description - Code refactor
# docs/description     - Documentation
# test/description     - Tests only
```

### Step 3: Development

**Before coding:**
- [ ] Understand the requirements
- [ ] Check existing similar features
- [ ] Plan your approach
- [ ] Identify files you'll modify

**While coding:**
- [ ] Follow code style guide
- [ ] Write clean, readable code
- [ ] Add comments for complex logic
- [ ] Keep components small and focused

**Testing as you go:**
```bash
# Run dev server
npm run dev

# In another terminal - run tests in watch mode
npm run test:watch

# Check types
npm run type-check
```

### Step 4: Quality Checks

Before committing, run:

```bash
# Lint check
npm run lint

# Fix auto-fixable issues
npm run lint:fix

# Type check
npm run type-check

# Run tests
npm run test

# Format code
npm run format
```

### Step 5: Commit

Use **Conventional Commits** format:

```bash
# Format: type(scope): description
# Types: feat, fix, docs, style, refactor, test, chore

git add .

# Examples:
git commit -m "feat(tasks): add filter by priority"
git commit -m "fix(auth): resolve token refresh issue"
git commit -m "refactor(api): simplify error handling"
git commit -m "docs(readme): update setup instructions"
```

**Commit message rules:**
- Keep first line under 72 characters
- Use present tense ("add" not "added")
- Be descriptive but concise
- Add body for complex changes

### Step 6: Push and Create PR

```bash
# Push to remote
git push origin feature/add-task-filters

# Create PR on GitHub/GitLab with:
# - Clear title
# - Description of changes
# - Screenshots (if UI changes)
# - Testing steps
```

### Step 7: Code Review

- Address review comments promptly
- Don't take feedback personally
- Ask questions if unclear
- Make requested changes
- Re-request review after updates

### Step 8: Merge

After approval:
- Ensure tests pass in CI
- Merge using squash or merge commit (follow team convention)
- Delete feature branch

---

## 📝 Code Style Guide

### TypeScript Best Practices

**Use strict types:**
```typescript
// ✅ Good
interface User {
  id: string;
  name: string;
  email: string;
}

function getUser(id: string): Promise<User> {
  return api.get(`/users/${id}`);
}

// ❌ Bad
function getUser(id: any): any {
  return api.get(`/users/${id}`);
}
```

**Avoid `any`:**
```typescript
// ✅ Good - use unknown and type guard
function processData(data: unknown) {
  if (typeof data === 'string') {
    return data.toUpperCase();
  }
  // handle other cases
}

// ❌ Bad
function processData(data: any) {
  return data.toUpperCase(); // might crash
}
```

**Use type inference when obvious:**
```typescript
// ✅ Good - type inferred
const count = 5;
const message = "Hello";

// ❌ Over-typed
const count: number = 5;
const message: string = "Hello";
```

### React Best Practices

**Functional components only:**
```typescript
// ✅ Good
function TaskCard({ task }: Props) {
  return <div>{task.title}</div>;
}

// ❌ Avoid class components
class TaskCard extends React.Component {
  render() {
    return <div>{this.props.task.title}</div>;
  }
}
```

**Extract logic into hooks:**
```typescript
// ✅ Good
function useTasks(filters: Filters) {
  return useQuery({
    queryKey: ['tasks', filters],
    queryFn: () => getTasks(filters),
  });
}

function TaskList({ filters }: Props) {
  const { data: tasks } = useTasks(filters);
  return <div>{/* render tasks */}</div>;
}

// ❌ Logic in component
function TaskList({ filters }: Props) {
  const [tasks, setTasks] = useState([]);
  
  useEffect(() => {
    getTasks(filters).then(setTasks);
  }, [filters]);
  
  return <div>{/* render tasks */}</div>;
}
```

**Keep components small:**
```typescript
// ✅ Good - single responsibility
function TaskCard({ task }: Props) {
  return (
    <Card>
      <TaskHeader task={task} />
      <TaskBody task={task} />
      <TaskFooter task={task} />
    </Card>
  );
}

// ❌ Too large
function TaskCard({ task }: Props) {
  return (
    <Card>
      {/* 200 lines of JSX */}
    </Card>
  );
}
```

### Naming Conventions

**Files:**
- Components: `PascalCase.tsx` (e.g., `TaskCard.tsx`)
- Hooks: `useSomething.ts` (e.g., `useTasks.ts`)
- Utils: `kebab-case.ts` (e.g., `date-utils.ts`)
- Types: `something.types.ts` (e.g., `task.types.ts`)

**Variables:**
- camelCase for variables and functions
- PascalCase for components and classes
- UPPER_CASE for constants

```typescript
// ✅ Good
const userName = "John";
const MAX_RETRIES = 3;
function fetchData() {}
function UserProfile() {}

// ❌ Bad
const UserName = "John";
const max_retries = 3;
function FetchData() {}
function userProfile() {}
```

### Import Order

```typescript
// 1. External dependencies
import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

// 2. Absolute imports from src
import { Button } from '@/shared/components/Button';
import { useAuth } from '@/core/auth/useAuth';

// 3. Relative imports
import { TaskCard } from './TaskCard';
import { useTasks } from '../hooks/useTasks';

// 4. Types
import type { Task } from '../types/task.types';

// 5. Styles (if any)
import './TaskList.css';
```

---

## 🧩 Component Guidelines

### Component Structure

```typescript
// 1. Imports
import React from 'react';
import { Button } from '@/shared/components/Button';
import type { Task } from '../types/task.types';

// 2. Types
interface TaskCardProps {
  task: Task;
  onEdit?: (task: Task) => void;
  onDelete?: (id: string) => void;
}

// 3. Component
export function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  // 4. Hooks
  const [isExpanded, setIsExpanded] = useState(false);
  
  // 5. Handlers
  const handleEdit = () => {
    onEdit?.(task);
  };
  
  // 6. Render
  return (
    <div className="task-card">
      <h3>{task.title}</h3>
      <p>{task.description}</p>
      {onEdit && <Button onClick={handleEdit}>Edit</Button>}
      {onDelete && <Button onClick={() => onDelete(task.id)}>Delete</Button>}
    </div>
  );
}
```

### Props Guidelines

**Always type props:**
```typescript
interface Props {
  title: string;
  description?: string;  // optional
  onClick: () => void;   // required callback
}
```

**Use destructuring:**
```typescript
// ✅ Good
function Component({ title, description }: Props) {
  return <div>{title}</div>;
}

// ❌ Avoid
function Component(props: Props) {
  return <div>{props.title}</div>;
}
```

**Default props:**
```typescript
function Component({ 
  title, 
  variant = 'primary' 
}: Props) {
  // variant defaults to 'primary'
}
```

### State Management in Components

**Use appropriate hooks:**
```typescript
// Local UI state
const [isOpen, setIsOpen] = useState(false);

// Server state
const { data, isLoading } = useQuery({...});

// Global state
const theme = useUiStore((state) => state.theme);

// Derived state
const filteredTasks = useMemo(
  () => tasks.filter(t => t.completed),
  [tasks]
);
```

### Event Handlers

**Naming convention:**
```typescript
// handle[Event]
const handleClick = () => {};
const handleSubmit = () => {};
const handleChange = (e: ChangeEvent) => {};
```

**Avoid inline functions in loops:**
```typescript
// ✅ Good
const handleDelete = (id: string) => () => {
  deleteTask(id);
};

return tasks.map(task => (
  <TaskCard 
    key={task.id}
    task={task}
    onDelete={handleDelete(task.id)}
  />
));

// ❌ Bad - creates new function on every render
return tasks.map(task => (
  <TaskCard 
    key={task.id}
    task={task}
    onDelete={() => deleteTask(task.id)}
  />
));
```

### Loading States

**Always handle loading states:**
```typescript
function TaskList() {
  const { data: tasks, isLoading, error } = useTasks();
  
  if (isLoading) return <Skeleton count={5} />;
  if (error) return <ErrorMessage error={error} />;
  if (!tasks?.length) return <EmptyState />;
  
  return <div>{/* render tasks */}</div>;
}
```

---

## 📋 Form Handling

### React Hook Form + Zod

**Basic form setup:**
```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// 1. Define schema
const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']),
  dueDate: z.date().optional(),
});

type FormData = z.infer<typeof schema>;

// 2. Component
function TaskForm({ onSubmit }: Props) {
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      priority: 'medium',
    },
  });
  
  const handleSubmit = form.handleSubmit((data) => {
    onSubmit(data);
  });
  
  return (
    <form onSubmit={handleSubmit}>
      <input {...form.register('title')} />
      {form.formState.errors.title && (
        <span>{form.formState.errors.title.message}</span>
      )}
      
      <select {...form.register('priority')}>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
      
      <button type="submit">Submit</button>
    </form>
  );
}
```

### Advanced Form Patterns

**Controlled components:**
```typescript
<Controller
  name="assignee"
  control={form.control}
  render={({ field }) => (
    <UserSelect
      value={field.value}
      onChange={field.onChange}
    />
  )}
/>
```

**Form with mutation:**
```typescript
function TaskForm() {
  const { createTask } = useTaskMutations();
  const form = useForm<FormData>({...});
  
  const onSubmit = form.handleSubmit(async (data) => {
    try {
      await createTask.mutateAsync(data);
      toast.success('Task created!');
      form.reset();
    } catch (error) {
      toast.error('Failed to create task');
    }
  });
  
  return <form onSubmit={onSubmit}>{/* form fields */}</form>;
}
```

---

## 🔌 API Integration

### API Function Pattern

```typescript
// modules/tasks/api/tasks.api.ts
import { api } from '@/core/api/api-client';
import type { Task, CreateTaskRequest } from '../types/task.types';

export const taskApi = {
  // GET
  getTasks: (params?: GetTasksParams) => 
    api.get<PaginatedResponse<Task>>('/api/v1/tasks', { params }),
  
  getTask: (id: string) => 
    api.get<ApiResponse<Task>>(`/api/v1/tasks/${id}`),
  
  // POST
  createTask: (data: CreateTaskRequest) => 
    api.post<ApiResponse<Task>>('/api/v1/tasks', data),
  
  // PUT
  updateTask: (id: string, data: UpdateTaskRequest) => 
    api.put<ApiResponse<Task>>(`/api/v1/tasks/${id}`, data),
  
  // DELETE
  deleteTask: (id: string) => 
    api.delete<ApiResponse<void>>(`/api/v1/tasks/${id}`),
};
```

### Query Hooks

```typescript
// modules/tasks/hooks/useTasks.ts
export const useTasks = (params?: GetTasksParams) => {
  return useQuery({
    queryKey: ['tasks', params],
    queryFn: () => taskApi.getTasks(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useTask = (id: string) => {
  return useQuery({
    queryKey: ['task', id],
    queryFn: () => taskApi.getTask(id),
    enabled: !!id, // only fetch if id exists
  });
};
```

### Mutation Hooks

```typescript
// modules/tasks/hooks/useTaskMutations.ts
export const useTaskMutations = () => {
  const queryClient = useQueryClient();
  
  const createTask = useMutation({
    mutationFn: taskApi.createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Task created!');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
  
  const updateTask = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaskRequest }) => 
      taskApi.updateTask(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['task', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
  
  return { createTask, updateTask };
};
```

---

## 🗂️ State Management

### React Query (Server State)

**Query keys:**
```typescript
// Follow hierarchical pattern
['tasks']                    // All tasks
['tasks', params]            // Filtered tasks
['task', id]                 // Single task
['task', id, 'comments']     // Task comments
```

**Cache invalidation:**
```typescript
// Invalidate specific query
queryClient.invalidateQueries({ queryKey: ['tasks'] });

// Invalidate multiple queries
queryClient.invalidateQueries({ queryKey: ['task', id] });
queryClient.invalidateQueries({ queryKey: ['tasks'] });
```

### Zustand (Client State)

**Creating a store:**
```typescript
// store/uiStore.ts
interface UiState {
  theme: 'light' | 'dark';
  sidebarOpen: boolean;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleSidebar: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  theme: 'light',
  sidebarOpen: true,
  setTheme: (theme) => set({ theme }),
  toggleSidebar: () => set((state) => ({ 
    sidebarOpen: !state.sidebarOpen 
  })),
}));
```

**Using the store:**
```typescript
function ThemeToggle() {
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);
  
  return (
    <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
      Toggle Theme
    </button>
  );
}
```

---

## ⚡ Real-time Features

### SignalR Integration

**Hub setup:**
```typescript
// modules/chat/signalr/chat.hub.ts
import { HubConnectionBuilder } from '@microsoft/signalr';

export const chatHub = {
  connection: null as HubConnection | null,
  
  async connect() {
    this.connection = new HubConnectionBuilder()
      .withUrl('/hubs/chat')
      .withAutomaticReconnect()
      .build();
    
    await this.connection.start();
  },
  
  on(event: string, callback: (...args: any[]) => void) {
    this.connection?.on(event, callback);
  },
  
  off(event: string) {
    this.connection?.off(event);
  },
  
  async send(method: string, ...args: any[]) {
    await this.connection?.invoke(method, ...args);
  },
};
```

**Using in hook:**
```typescript
export const useChatHub = (roomId: string) => {
  const queryClient = useQueryClient();
  
  useEffect(() => {
    chatHub.connect();
    
    chatHub.on('ReceiveMessage', (message) => {
      queryClient.invalidateQueries({ 
        queryKey: ['chat', 'messages', roomId] 
      });
    });
    
    return () => {
      chatHub.off('ReceiveMessage');
    };
  }, [roomId, queryClient]);
};
```

---

## 🌍 Internationalization

### Adding Translations

**Translation files:** `public/locales/{lang}/module.json`

```json
// public/locales/en/tasks.json
{
  "title": "Tasks",
  "create": "Create Task",
  "edit": "Edit Task",
  "delete": "Delete Task",
  "fields": {
    "title": "Title",
    "description": "Description"
  }
}
```

### Using Translations

```typescript
import { useTranslation } from 'react-i18next';

function TaskPage() {
  const { t } = useTranslation('tasks');
  
  return (
    <div>
      <h1>{t('title')}</h1>
      <button>{t('create')}</button>
    </div>
  );
}
```

---

## 🧪 Testing

### Component Tests

```typescript
import { render, screen } from '@testing-library/react';
import { TaskCard } from './TaskCard';

describe('TaskCard', () => {
  it('renders task title', () => {
    const task = { id: '1', title: 'Test Task' };
    render(<TaskCard task={task} />);
    
    expect(screen.getByText('Test Task')).toBeInTheDocument();
  });
});
```

### Hook Tests

```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { useTasks } from './useTasks';

describe('useTasks', () => {
  it('fetches tasks', async () => {
    const { result } = renderHook(() => useTasks());
    
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toBeDefined();
  });
});
```

---

## ❌ Error Handling

### API Error Handling

```typescript
try {
  await createTask(data);
  toast.success('Task created!');
} catch (error) {
  if (isAxiosError(error)) {
    if (error.response?.status === 400) {
      // Validation error
      const errors = getValidationErrors(error);
      // Show field errors
    } else if (error.response?.status === 403) {
      toast.error('Permission denied');
    } else {
      toast.error('Something went wrong');
    }
  }
}
```

**See also:** [Error Utilities](../src/core/utils/error.utils.ts)

---

## 📚 Best Practices Summary

✅ **DO:**
- Write type-safe code
- Extract logic into hooks
- Keep components small and focused
- Handle loading/error states
- Write tests for critical code
- Use conventional commits
- Run linter before committing

❌ **DON'T:**
- Use `any` type
- Make components too large
- Duplicate code
- Commit without testing
- Skip error handling
- Ignore TypeScript errors

---

## 🎯 Quick Reference

**Common Commands:**
```bash
npm run dev          # Start dev server
npm run test         # Run tests
npm run lint         # Check code quality
npm run type-check   # Check types
```

**Useful Hooks:**
- `useQuery` - Fetch data
- `useMutation` - Mutate data
- `useState` - Local state
- `useEffect` - Side effects
- `useMemo` - Memoized values
- `useCallback` - Memoized functions

**Further Reading:**
- [Architecture](ARCHITECTURE.md)
- [Component Library](COMPONENT_LIBRARY.md)
- [Module Docs](modules/)
