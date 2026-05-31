---
description: "Use when writing tests, creating MSW mock handlers, testing hooks, or testing components. Covers test file placement, custom render utilities, MSW handler structure, and Vitest patterns."
applyTo: "src/**/*.ts, src/**/*.tsx"
---

# Testing Conventions

## Test File Placement

- Colocate tests next to source in `__tests__/` subdirectories
- Naming: `<FileName>.test.ts` (unit) · `<FileName>.test.tsx` (component) · `<FileName>.integration.test.tsx` (integration)

```
src/modules/tasks/
├── hooks/
│   ├── useTasks.ts
│   └── __tests__/
│       ├── useTasks.test.ts
│       └── useTaskMutations.test.ts
├── validators/
│   └── __tests__/
│       └── task.validators.test.ts
└── pages/
    └── __tests__/
        └── TasksPage.integration.test.tsx
```

## Custom Render Utilities

Always import `render`, `renderHook`, `screen`, `waitFor`, etc. from `@/test/test-utils` — NOT from `@testing-library/react` directly. The custom wrappers pre-configure `QueryClientProvider`, `I18nextProvider`, and `MemoryRouter`.

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, render, renderHook, waitFor } from '@/test/test-utils';
```

## Testing Hooks

```typescript
import { renderHook, waitFor } from '@/test/test-utils';
import { useTasks } from '../useTasks';

describe('useTasks', () => {
  it('returns tasks list', async () => {
    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.items).toHaveLength(2);
  });
});
```

## Testing Components

```typescript
import { screen, render } from '@/test/test-utils';
import TaskForm from '../TaskForm';

describe('TaskForm', () => {
  it('renders title input', () => {
    render(<TaskForm onSubmit={vi.fn()} isSubmitting={false} />);
    expect(screen.getByLabelText(/task title/i)).toBeInTheDocument();
  });
});
```

## MSW Handler Pattern

- Place handlers in `src/test/msw/handlers/<feature>.handlers.ts`
- Import and spread into the main `src/test/msw/handlers.ts`
- Use `createSuccessResponse`, `createErrorResponse`, `createPaginatedResponse` helpers
- The MSW server is set up in `src/test/msw/server.ts` and started globally via `src/test/setup.ts` (`beforeAll(server.listen)`, `afterEach(server.resetHandlers)`, `afterAll(server.close)`). Do not instantiate a new server in individual test files.
- The MSW server is set up in `src/test/msw/server.ts` and started globally via `src/test/setup.ts` (`beforeAll(server.listen)`, `afterEach(server.resetHandlers)`, `afterAll(server.close)`). Do not instantiate a new server in individual test files.

```typescript
import { http, HttpResponse } from 'msw';
import { API_PREFIX } from '../constants';
import { createPaginatedResponse, createSuccessResponse, createErrorResponse } from '../response-helpers';

// mockTasks is a module-level const — it is a read-only fixture and must never be mutated.
// In test files, always construct mutable mock objects inside each `it` block or reset in `beforeEach`.
const mockTasks = [ /* ... */ ] as const;

export const taskHandlers = [
  http.get(`${API_PREFIX}/tasks`, ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('pageNumber') ?? 1);
    const pageSize = Number(url.searchParams.get('pageSize') ?? 10);
    return HttpResponse.json(createPaginatedResponse(mockTasks, page, pageSize, mockTasks.length));
  }),

  http.post(`${API_PREFIX}/tasks`, async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json(createSuccessResponse({ id: 'new-id', ...body }), { status: 201 });
  }),

  http.get(`${API_PREFIX}/tasks/:id`, ({ params }) => {
    const task = mockTasks.find((t) => t.id === params.id);
    if (!task) return HttpResponse.json(createErrorResponse('Not found', 404, 'NOT_FOUND'), { status: 404 });
    return HttpResponse.json(createSuccessResponse(task));
  }),
];
```

```typescript
// src/test/msw/handlers.ts
import { taskHandlers } from './handlers/tasks.handlers';

export const handlers = [
  ...taskHandlers,
  // other feature handlers...
];
```

## Overriding Handlers in Tests

To override a handler for a single test (e.g. to simulate an error response), use `server.use(...)` inside the test body. `afterEach(server.resetHandlers)` in the global setup restores defaults automatically.

```typescript
import { server } from '@/test/msw/server';
import { http, HttpResponse } from 'msw';
import { createErrorResponse } from '@/test/msw/response-helpers';
import { API_PREFIX } from '@/test/msw/constants';

it('shows an error when the server fails', async () => {
  server.use(
    http.get(`${API_PREFIX}/tasks`, () =>
      HttpResponse.json(createErrorResponse('Server error', 500, 'SERVER_ERROR'), { status: 500 })
    )
  );
  // ... render and assert
});
```

## Mocking Modules

```typescript
import { vi } from 'vitest';

vi.mock('@/core/hooks/useAuth');
import * as authModule from '@/core/hooks/useAuth';

beforeEach(() => vi.clearAllMocks());

vi.spyOn(authModule, 'useAuth').mockReturnValue({ user: null, isAuthenticated: false, /* ... */ });
```

## Overriding Handlers for Error Cases

To test an error response for a normally-success endpoint, override the handler inside the test body using `server.use(...)`. The global `afterEach(server.resetHandlers)` in `src/test/setup.ts` restores defaults automatically after each test.

```typescript
import { server } from '@/test/msw/server';
import { http, HttpResponse } from 'msw';
import { API_PREFIX } from '@/test/msw/constants';
import { createErrorResponse } from '@/test/msw/response-helpers';

it('shows error state on server failure', async () => {
  server.use(
    http.get(`${API_PREFIX}/tasks`, () =>
      HttpResponse.json(createErrorResponse('Server error', 500, 'SERVER_ERROR'), { status: 500 })
    )
  );
  // ... render and assert error UI
});
```

## Rules

- Do NOT import from `@testing-library/react` — always use `@/test/test-utils`
- Do NOT share mutable mock data between tests — create fresh instances per test. Handler-level fixture arrays like `mockTasks` are fine as module-level `const` values as long as they are never mutated. In test files, always construct mutable mock objects inside each `it` block or reset them in `beforeEach`.
- Do NOT use `screen.getByTestId` as first choice — prefer accessible queries (`getByRole`, `getByLabelText`)
- Do NOT write MSW handlers inline in test files — put them in `src/test/msw/handlers/`
