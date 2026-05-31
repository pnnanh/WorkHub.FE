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
- Export both a static default instance (for type inference only — do NOT use it at runtime in components) AND a factory that accepts the `t` translator for i18n-aware error messages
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

// Static default — for type inference ONLY; do not use at runtime in components
// Import `defaultTranslator` from `src/core/utils/i18n.utils.ts` — it is a no-op
// translator that returns the `defaultValue` directly.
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
  // Pass `apiError` directly from your mutation hook's `error` return value.
  // Pass `null` or `undefined` when there is no error — `useApiFormErrors` handles falsy values safely.
  // If a server error key does not match any registered field, `useApiFormErrors` calls
  // setError("root.serverError", { message }) so the error surfaces at the form level via <FormError />.
  // Pass `error` from the React Query mutation hook directly; pass null/undefined when there
  // is no error — `useApiFormErrors` handles falsy values safely.
  // If a server error field does not match any registered field, `useApiFormErrors` calls
  // setError("root.serverError", { message }) so it surfaces via <FormError> at form level.

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <FormInput name="title" control={control} label={t('form.title')} />
    </form>
  );
};
```

## Conditional Fields

For forms with optional sections or fields that depend on other field values:

- Use `z.discriminatedUnion` or `.superRefine()` in the schema to encode the conditional constraint.
- Conditionally render the `Controller`-backed component in JSX; the field must still be registered when visible.
- Add `shouldUnregister: true` to `useForm` options if the field value should be cleared when the field is hidden.

```typescript
const schema = z.object({
  type: z.enum(['simple', 'detailed']),
  details: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.type === 'detailed' && !data.details) {
    ctx.addIssue({ code: 'custom', path: ['details'], message: 'Details required' });
  }
});

// In component:
const { watch } = useForm({ shouldUnregister: true });
const type = watch('type');
{type === 'detailed' && <FormTextarea name="details" control={control} label="Details" />}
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
- Do NOT use `register` directly for any input — always use the shared `Controller`-backed components from `src/shared/components/forms/`
- Always call `useApiFormErrors(apiError, setError)` when the form submits to the API. Pass `error` from the React Query hook directly; `null`/`undefined` is safe when there is no error.
