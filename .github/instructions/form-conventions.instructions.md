---
description: "Use when building forms, writing zod validators, or integrating react-hook-form. Covers schema colocation, i18n-aware validation, Controller usage, and server error mapping."
applyTo: "src/**/*.ts, src/**/*.tsx"
---

# Form Conventions

## Stack

- `react-hook-form` for form state management
- `zod` for schema validation, via `@hookform/resolvers/zod`
- `useApiFormErrors` to auto-map server validation errors onto fields

## Validator Location

- All schemas live in `src/modules/<feature>/validators/<feature>.validators.ts`
- Export both a static default instance AND a factory that accepts the `t` translator for i18n-aware error messages
- Barrel-export from `src/modules/<feature>/validators/index.ts`

```
src/modules/tasks/
└── validators/
    ├── task.validators.ts
    ├── index.ts
    └── __tests__/
```

## Schema Pattern

Schemas accept a `TFunction` so error messages update when the locale changes.

```typescript
import { z } from 'zod';
import type { TFunction } from 'i18next';
import { stringField } from '../../../core/utils/validation.utils';

type TasksTranslator = TFunction<'tasks'>;

const buildTaskSchemas = (t: TasksTranslator) => {
  const msg = (key: string, fallback: string, opts?: Record<string, unknown>) =>
    t(key, { defaultValue: fallback, ...opts });

  const createTaskSchema = z.object({
    title: stringField(
      t('form.title', { defaultValue: 'Task title' }),
      1, 200,
      {
        min: msg('validation.requiredField', '{{field}} is required', { field: 'Task title' }),
        max: msg('validation.maxLength', '{{field}} must be at most {{max}} characters', { field: 'Task title', max: 200 }),
      }
    ),
    priority: z.nativeEnum(TaskPriority),
    assigneeId: z.string().uuid(msg('validation.invalidAssigneeId', 'Invalid assignee ID')).optional(),
  });

  return { createTaskSchema };
};

// Static default (for type inference)
const defaultSchemas = buildTaskSchemas(defaultTranslator);
export const { createTaskSchema } = defaultSchemas;

// i18n-aware factory (use in components)
export const createTaskSchemas = (t: TasksTranslator) => buildTaskSchemas(t);

// Inferred types
export type CreateTaskFormValues = z.infer<typeof createTaskSchema>;
```

## Component Pattern

- Rebuild the schema via `useMemo` whenever `i18n.language` changes
- Use `zodResolver` to connect the schema
- Pass `control` (not `register`) to shared form components

```typescript
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { createTaskSchemas, type CreateTaskFormValues } from '../validators';

const TaskForm: React.FC<TaskFormProps> = ({ onSubmit, isSubmitting, apiError }) => {
  const { t, i18n } = useTranslation('tasks');
  const { createTaskSchema } = useMemo(() => createTaskSchemas(t), [t, i18n.language]);

  const { control, handleSubmit, setError } = useForm<CreateTaskFormValues>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: { title: '', priority: TaskPriority.Medium },
  });

  useApiFormErrors(apiError, setError); // Map server validation errors → fields

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <FormInput name="title" control={control} label={t('form.title')} />
    </form>
  );
};
```

## Shared Form Components

Use wrappers from `src/shared/components/forms/` — they integrate `Controller` internally:

| Component | Use For |
|-----------|---------|
| `FormInput` | Text / email / password inputs |
| `FormSelect` | Dropdown selects |
| `FormTextarea` | Multi-line text |
| `FormCheckbox` | Boolean toggles |
| `FormError` | Standalone error message display |

## Rules

- Do NOT call `useTranslation` without specifying the feature namespace
- Do NOT define validators inline in page/component files — colocate in `validators/`
- Do NOT use `register` directly for complex inputs — prefer `Controller`-backed form components
- Always call `useApiFormErrors(apiError, setError)` when the form submits to the API
