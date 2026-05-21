import '@testing-library/jest-dom/vitest';
import { server } from './msw/server';

// globals: true in vitest.config.ts provides beforeAll/afterEach/afterAll as globals
beforeAll(() => server.listen({ onUnhandledRequest: 'warn' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
