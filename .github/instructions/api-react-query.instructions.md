---
description: "Use when writing API functions, React Query hooks, query keys, or data fetching logic. Covers naming conventions, key structure, useApiQuery/useApiMutation wrappers, and mutation invalidation patterns."
applyTo: "src/**/*.ts, src/**/*.tsx"
---

# API & React Query Conventions

## API Functions

- Place in `src/modules/<feature>/api/<feature>.api.ts`
- Name as `verb + resource`: `getTasks`, `createTask`, `updateTask`, `deleteTask`
- Use the `request` wrapper from `src/core/api/` (NOT direct axios calls)
- Always type both request payload and response

```typescript
export const createTask = (payload: CreateTaskRequest): Promise<ApiResponse<Task>> =>
  request<Task>({ url: API_ENDPOINTS.tasks.create, method: 'POST', data: payload });

export const listTasks = (params?: TasksQueryParams): Promise<ApiResponse<PaginatedResponse<Task>>> =>
  request<PaginatedResponse<Task>>({ url: API_ENDPOINTS.tasks.list, method: 'GET', params });
```

## Query Keys

- Place in `src/modules/<feature>/api/queryKeys.ts`
- Export a `<feature>Keys` object with stable, hierarchical arrays
- Key structure: `['feature']` → `['feature', 'list']` → `['feature', 'list', params]` / `['feature', 'detail', id]`
- Use `null` (not `undefined`) for optional params — apply the `?? null` null-coalescing pattern to convert `undefined` values to `null` in key arrays (e.g. `params?.status ?? null`)

```typescript
export const taskKeys = {
  all: () => ['tasks'] as const,
  lists: () => ['tasks', 'list'] as const,
  list: (params?: TasksQueryParams) => ['tasks', 'list', params?.status ?? null, /* ... */] as const,
  detail: (id?: string) => ['tasks', 'detail', id ?? null] as const,
};
```

## Query Hooks

- Place in `src/modules/<feature>/hooks/use<Feature>s.ts`
- Use `useApiQuery` wrapper (NOT raw `useQuery`) — it applies project-wide defaults
- Unwrap the response with `unwrapApiResponse(response, fallbackMessage)`
- For queries that depend on optional params, pass `enabled: !!id` to `useApiQuery` to prevent fetching until the value is defined

```typescript
export const useTasks = (params?: TasksQueryParams) => {
  return useApiQuery<PaginatedResponse<Task>, ApiError>({
    queryKey: taskKeys.list(params),
    queryFn: async () => {
      const response = await listTasks(params);
      return unwrapApiResponse(response, 'Failed to load tasks');
    },
  });
};
```

## Mutation Hooks

- Place in `src/modules/<feature>/hooks/use<Feature>Mutations.ts`
- Use `useApiMutation` wrapper (NOT raw `useMutation`) — mutations never retry
- Declare `meta.invalidateQueries` with the keys to invalidate on success
- For optimistic updates, use `onMutate` / `onError` callbacks directly on the `useApiMutation` call. Do not place optimistic logic inside `mutationFn`

```typescript
export const useCreateTask = () => {
  return useApiMutation<Task, ApiError, CreateTaskRequest>({
    mutationFn: async (payload) => {
      const response = await createTask(payload);
      return unwrapApiResponse(response, 'Failed to create task');
    },
    meta: { invalidateQueries: [taskKeys.all()] },
  });
};

export const useUpdateTask = (id?: string) => {
  return useApiMutation<void, ApiError, UpdateTaskRequest>({
    mutationFn: async (payload) => {
      if (!id) throw createClientApiError('Task ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await updateTask(id, payload);
      ensureApiResponseSuccess(response, 'Failed to update task');
    },
    meta: { invalidateQueries: [taskKeys.detail(id), taskKeys.all()] },
  });
};
```

## Rules

- Do NOT call API functions directly inside page components — use hooks
- Do NOT use raw `useQuery` / `useMutation` — always use `useApiQuery` / `useApiMutation`
- Do NOT hardcode query keys as strings — always use the `<feature>Keys` factory
- Do NOT retry mutations (`useApiMutation` enforces `retry: 0`)
- Let `unwrapApiResponse` errors propagate — do not catch them inside `queryFn` or `mutationFn`. Handle them at the call site via the `error` return value of the hook or a React Query error boundary.
