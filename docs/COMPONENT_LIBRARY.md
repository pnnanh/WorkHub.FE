# 🎨 Component Library

Comprehensive guide to WorkHub's shared component library and design system.

**Last Updated:** March 2026

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Design System](#design-system)
3. [Form Components](#form-components)
4. [Layout Components](#layout-components)
5. [Navigation Components](#navigation-components)
6. [Data Display Components](#data-display-components)
7. [Feedback Components](#feedback-components)
8. [Creating New Components](#creating-new-components)

---

## 📖 Overview

WorkHub's component library provides:
- **Reusable UI components** built with React + TypeScript
- **Consistent design system** using Tailwind CSS
- **Accessible components** following WAI-ARIA guidelines
- **Fully typed** with TypeScript for better DX

### Component Location

All shared components are in `src/shared/components/`:

```
src/shared/components/
├── Button/
│   ├── Button.tsx
│   ├── Button.types.ts
│   └── index.ts
├── Input/
├── Modal/
├── Table/
└── ...
```

### Usage Pattern

```typescript
// Import from shared components
import { Button } from '@/shared/components/Button';
import { Input } from '@/shared/components/Input';

function MyComponent() {
  return (
    <div>
      <Input placeholder="Enter text" />
      <Button>Submit</Button>
    </div>
  );
}
```

---

## 🎨 Design System

### Colors

**Primary Colors:**
```typescript
primary: {
  50: '#eff6ff',
  100: '#dbeafe',
  // ... blues
  900: '#1e3a8a',
}
```

**Usage:**
```tsx
<div className="bg-primary-500 text-white">Content</div>
```

### Typography

**Font Family:**
- Primary: Inter (sans-serif)
- Monospace: JetBrains Mono

**Font Sizes:**
```typescript
text-xs:   0.75rem   (12px)
text-sm:   0.875rem  (14px)
text-base: 1rem      (16px)
text-lg:   1.125rem  (18px)
text-xl:   1.25rem   (20px)
text-2xl:  1.5rem    (24px)
text-3xl:  1.875rem  (30px)
```

### Spacing

```typescript
spacing: {
  0: '0px',
  1: '0.25rem',   // 4px
  2: '0.5rem',    // 8px
  3: '0.75rem',   // 12px
  4: '1rem',      // 16px
  5: '1.25rem',   // 20px
  6: '1.5rem',    // 24px
  8: '2rem',      // 32px
  10: '2.5rem',   // 40px
  12: '3rem',     // 48px
  16: '4rem',     // 64px
  // ...
}
```

### Border Radius

```typescript
rounded-none: 0
rounded-sm:   0.125rem  (2px)
rounded:      0.25rem   (4px)
rounded-md:   0.375rem  (6px)
rounded-lg:   0.5rem    (8px)
rounded-xl:   0.75rem   (12px)
rounded-full: 9999px
```

### Shadows

```typescript
shadow-sm:   0 1px 2px 0 rgb(0 0 0 / 0.05)
shadow:      0 1px 3px 0 rgb(0 0 0 / 0.1)
shadow-md:   0 4px 6px -1px rgb(0 0 0 / 0.1)
shadow-lg:   0 10px 15px -3px rgb(0 0 0 / 0.1)
shadow-xl:   0 20px 25px -5px rgb(0 0 0 / 0.1)
```

---

## 📝 Form Components

### Button

**Variants:** primary, secondary, danger, ghost

```tsx
import { Button } from '@/shared/components/Button';

// Default (primary)
<Button>Click Me</Button>

// Variants
<Button variant="secondary">Secondary</Button>
<Button variant="danger">Delete</Button>
<Button variant="ghost">Ghost</Button>

// Sizes
<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>

// States
<Button disabled>Disabled</Button>
<Button loading>Loading...</Button>

// With icon
<Button icon={<PlusIcon />}>Add Task</Button>
```

**Props:**
```typescript
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  fullWidth?: boolean;
  onClick?: () => void;
  children: ReactNode;
}
```

### Input

**Types:** text, email, password, number, tel, url

```tsx
import { Input } from '@/shared/components/Input';

// Basic
<Input 
  placeholder="Enter task title"
  value={value}
  onChange={(e) => setValue(e.target.value)}
/>

// With label
<Input 
  label="Task Title"
  required
/>

// With error
<Input 
  label="Email"
  error="Invalid email address"
/>

// Disabled
<Input disabled />

// With icon
<Input 
  icon={<SearchIcon />}
  placeholder="Search..."
/>
```

**Props:**
```typescript
interface InputProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url';
  label?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  icon?: ReactNode;
}
```

### Select

```tsx
import { Select } from '@/shared/components/Select';

<Select
  label="Priority"
  options={[
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
  ]}
  value={priority}
  onChange={setPriority}
/>
```

### Checkbox

```tsx
import { Checkbox } from '@/shared/components/Checkbox';

<Checkbox
  label="Mark as completed"
  checked={completed}
  onChange={setCompleted}
/>
```

### Textarea

```tsx
import { Textarea } from '@/shared/components/Textarea';

<Textarea
  label="Description"
  rows={4}
  placeholder="Enter task description..."
  value={description}
  onChange={(e) => setDescription(e.target.value)}
/>
```

---

## 🏗️ Layout Components

### Container

Centers content with max width:

```tsx
import { Container } from '@/shared/components/Container';

<Container>
  <h1>Page Title</h1>
  <p>Content here...</p>
</Container>

// Custom max width
<Container maxWidth="4xl">
  Content
</Container>
```

### Card

```tsx
import { Card, CardHeader, CardBody, CardFooter } from '@/shared/components/Card';

<Card>
  <CardHeader>
    <h2>Task Details</h2>
  </CardHeader>
  <CardBody>
    <p>Task content...</p>
  </CardBody>
  <CardFooter>
    <Button>Save</Button>
  </CardFooter>
</Card>
```

### Grid

```tsx
import { Grid } from '@/shared/components/Grid';

<Grid cols={3} gap={4}>
  <div>Item 1</div>
  <div>Item 2</div>
  <div>Item 3</div>
</Grid>

// Responsive
<Grid cols={{ sm: 1, md: 2, lg: 3 }} gap={4}>
  {/* Items */}
</Grid>
```

### Stack

Vertical or horizontal spacing:

```tsx
import { Stack } from '@/shared/components/Stack';

<Stack direction="vertical" spacing={4}>
  <div>Item 1</div>
  <div>Item 2</div>
  <div>Item 3</div>
</Stack>

<Stack direction="horizontal" spacing={2}>
  <Button>Cancel</Button>
  <Button>Save</Button>
</Stack>
```

---

## 🧭 Navigation Components

### Tabs

```tsx
import { Tabs, Tab } from '@/shared/components/Tabs';

<Tabs value={activeTab} onChange={setActiveTab}>
  <Tab value="all">All Tasks</Tab>
  <Tab value="active">Active</Tab>
  <Tab value="completed">Completed</Tab>
</Tabs>
```

### Breadcrumb

```tsx
import { Breadcrumb } from '@/shared/components/Breadcrumb';

<Breadcrumb
  items={[
    { label: 'Home', href: '/' },
    { label: 'Tasks', href: '/tasks' },
    { label: 'Task #123' },
  ]}
/>
```

### Pagination

```tsx
import { Pagination } from '@/shared/components/Pagination';

<Pagination
  currentPage={page}
  totalPages={totalPages}
  onPageChange={setPage}
/>
```

---

## 📊 Data Display Components

### Table

```tsx
import { Table } from '@/shared/components/Table';

<Table
  columns={[
    { key: 'title', header: 'Title' },
    { key: 'status', header: 'Status' },
    { key: 'assignee', header: 'Assignee' },
  ]}
  data={tasks}
  onRowClick={(task) => navigate(`/tasks/${task.id}`)}
/>
```

### Badge

```tsx
import { Badge } from '@/shared/components/Badge';

<Badge variant="success">Completed</Badge>
<Badge variant="warning">In Progress</Badge>
<Badge variant="danger">Overdue</Badge>
```

### Avatar

```tsx
import { Avatar } from '@/shared/components/Avatar';

<Avatar
  src="/path/to/image.jpg"
  alt="John Doe"
  size="md"
/>

// With fallback
<Avatar
  name="John Doe"
  size="lg"
/>
```

### Skeleton

Loading placeholder:

```tsx
import { Skeleton } from '@/shared/components/Skeleton';

<Skeleton width={200} height={20} />
<Skeleton count={5} />
```

---

## 💬 Feedback Components

### Modal

```tsx
import { Modal } from '@/shared/components/Modal';

<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Confirm Deletion"
>
  <p>Are you sure you want to delete this task?</p>
  <div className="mt-4 flex gap-2">
    <Button variant="danger" onClick={handleDelete}>Delete</Button>
    <Button variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
  </div>
</Modal>
```

### Toast

```tsx
import { toast } from '@/core/utils/toast';

// Success
toast.success('Task created successfully!');

// Error
toast.error('Failed to create task');

// Warning
toast.warning('You have unsaved changes');

// Info
toast.info('New version available');
```

### Alert

```tsx
import { Alert } from '@/shared/components/Alert';

<Alert variant="success">
  Task completed successfully!
</Alert>

<Alert variant="error">
  Failed to load tasks. Please try again.
</Alert>

<Alert variant="warning">
  This task is overdue.
</Alert>

<Alert variant="info">
  You have 5 tasks due today.
</Alert>
```

### Loading Spinner

```tsx
import { Spinner } from '@/shared/components/Spinner';

<Spinner size="sm" />
<Spinner size="md" />
<Spinner size="lg" />
```

### Progress Bar

```tsx
import { Progress } from '@/shared/components/Progress';

<Progress value={75} max={100} />

// With label
<Progress 
  value={3} 
  max={10} 
  label="3 of 10 tasks completed"
/>
```

---

## 🛠️ Creating New Components

### Component Template

```tsx
// src/shared/components/MyComponent/MyComponent.tsx
import React from 'react';
import { MyComponentProps } from './MyComponent.types';

export function MyComponent({ 
  variant = 'primary',
  children,
  ...props 
}: MyComponentProps) {
  return (
    <div 
      className={`my-component my-component--${variant}`}
      {...props}
    >
      {children}
    </div>
  );
}
```

### Types File

```tsx
// src/shared/components/MyComponent/MyComponent.types.ts
import { ReactNode } from 'react';

export interface MyComponentProps {
  variant?: 'primary' | 'secondary';
  children: ReactNode;
  className?: string;
}
```

### Index File

```tsx
// src/shared/components/MyComponent/index.ts
export { MyComponent } from './MyComponent';
export type { MyComponentProps } from './MyComponent.types';
```

### Component Checklist

When creating new components:

- [ ] TypeScript props interface
- [ ] Default prop values
- [ ] Accessibility attributes (aria-*, role)
- [ ] Loading state (if applicable)
- [ ] Error state (if applicable)
- [ ] Empty state (if applicable)
- [ ] Responsive design
- [ ] Dark mode support (if app uses)
- [ ] Unit tests
- [ ] Storybook story (if using)
- [ ] Documentation

### Best Practices

**1. Keep components pure:**
```tsx
// ✅ Good - pure component
function UserCard({ user }: Props) {
  return <div>{user.name}</div>;
}

// ❌ Bad - has side effects
function UserCard({ user }: Props) {
  useEffect(() => {
    fetchUserData(); // Don't fetch in shared component
  }, []);
  
  return <div>{user.name}</div>;
}
```

**2. Compose components:**
```tsx
function TaskCard({ task }: Props) {
  return (
    <Card>
      <CardHeader>
        <Badge variant="success">{task.status}</Badge>
      </CardHeader>
      <CardBody>
        <h3>{task.title}</h3>
      </CardBody>
    </Card>
  );
}
```

**3. Use semantic HTML:**
```tsx
// ✅ Good
<button type="button">Click me</button>

// ❌ Bad
<div onClick={handleClick}>Click me</div>
```

**4. Accessibility:**
```tsx
<button
  aria-label="Close modal"
  aria-pressed={isOpen}
  disabled={disabled}
>
  ×
</button>
```

---

## 📚 Further Reading

- [Development Guide](DEVELOPMENT_GUIDE.md)
- [Architecture](ARCHITECTURE.md)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [React Aria Guidelines](https://www.w3.org/WAI/ARIA/apg/)
