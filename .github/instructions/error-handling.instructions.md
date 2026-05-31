---
description: "Use when handling API errors, displaying error messages, mapping server validation errors to form fields, showing alerts or toasts, or working with ApiError types and error codes."
applyTo: "src/**/*.ts, src/**/*.tsx"
---

# Error Handling Conventions

## Error Types

The project uses a structured `ApiError` type from `src/core/types/api.types.ts`:

```typescript
type ApiError = {
  code?: string;         // e.g. 'Validation.Failed', 'General.NotFound'
  type?: string;
  title?: string;
  message: string;       // Human-readable message
  statusCode: number;    // HTTP status
  details?: Record<string, string[]>; // Field-level validation errors
  metadata?: Record<string, unknown>;
};
```

## Form Validation Errors (field-level)

When a mutation returns a `Validation.Failed` error, use `useApiFormErrors` to automatically map `error.details` onto the form fields:

```typescript
const { mutate, isPending, error } = useCreateTask();
const { control, handleSubmit, setError } = useForm<CreateTaskFormValues>({ /* ... */ });

useApiFormErrors(error, setError); // maps server field errors → RHF setError

const errorMessage = getApiFormErrorMessage(error); // non-null only for non-field errors

return (
  <form onSubmit={handleSubmit(onSubmit)}>
    {errorMessage && <Alert variant="error" description={errorMessage} />}
    <FormInput name="title" control={control} label="Title" />
    {/* FormInput renders field-level error automatically */}
  </form>
);
```

`getApiFormErrorMessage` returns `null` when the error is purely field-level (all errors already shown inline) and returns the error message string for general/non-field errors. If `error.details` contains keys that do not match any form field, `getApiFormErrorMessage` will return the top-level message — no additional handling is needed, as the unmatched field errors are already surfaced via the message string.

## Non-Form / Page-Level Errors

Display via `<Alert variant="error" />` near the relevant content. Always guard with `isApiError` before accessing `error.message`; show a generic fallback for non-API errors:

```typescript
const { data, isPending, error } = useTasks();

if (isPending) return <Spinner />;
if (error) return <Alert variant="error" description={isApiError(error) ? error.message : 'An unexpected error occurred. Please try again.'} />;

return <TaskList tasks={data.items} />;
```

> React Query hooks typed with `ApiError` satisfy `isApiError` by construction, but the guard is still required unconditionally so that network-level or unexpected errors (e.g. `TypeError`, timeout) are caught and shown with the safe fallback message instead of a raw JS error string.

## Imperative / Manual Async Calls

For async event handlers or utility functions that do not use React Query, wrap in `try/catch`, narrow the type with `isApiError`, then surface via local component state:

```typescript
const handleClick = async () => {
  try {
    await someAsyncOperation();
  } catch (err) {
    const message = isApiError(err)
      ? err.message
      : 'An unexpected error occurred. Please try again.';
    setErrorMessage(message); // local useState feeding into <Alert />
  }
};

// In render:
{errorMessage && <Alert variant="error" description={errorMessage} />}
```

Use `createClientApiError` to construct a structured error when the failure originates client-side (e.g. a missing required parameter) before throwing or surfacing it.

## Error Utilities

From `src/core/utils/error.utils.ts`:

| Function | Use |
|----------|-----|
| `isApiError(error)` | Type-guard to check if `unknown` is `ApiError` |
| `isAxiosError(error)` | Type-guard for Axios errors |
| `getApiErrorMessage(error)` | Extract human-readable message from an `ApiError` |
| `createClientApiError(message, opts)` | Create a client-side `ApiError` (e.g. missing required param) |
| `unwrapApiResponse(response, fallback)` | Unwrap `ApiResponse<T>` and throw on failure — use in query/mutation fns |
| `ensureApiResponseSuccess(response, fallback)` | Assert success, throw on failure — use for void mutations |

## Error Code Contract

Preserve backend error codes when surfacing errors to users. Known codes:

| Code | Meaning |
|------|---------|
| `Validation.Failed` | Field-level validation — use `useApiFormErrors` |
| `General.NotFound` | Resource not found |
| `General.BadRequest` | Bad input from the client |
| `General.Unauthorized` | Not authenticated |
| `General.Forbidden` | Insufficient permissions |

Full contract in `/memories/repo/ERROR_CODE_CONTRACT.md`.

## Error Boundaries

Wrap page-level trees with `<ErrorBoundary>` from `src/shared/components/feedback/ErrorBoundary.tsx` to catch unexpected render errors gracefully.

## Rules

- Do NOT show raw `error.message` without checking `isApiError(error)` first
- Do NOT swallow errors silently — always surface them via `Alert` or field errors
- Do NOT duplicate error display: if using `useApiFormErrors`, only show non-field errors via `getApiFormErrorMessage`
- Do NOT create custom error display patterns — use `<Alert variant="error" />` consistently
- Always preserve `error.code` — do not discard backend error codes when rethrowing or logging
