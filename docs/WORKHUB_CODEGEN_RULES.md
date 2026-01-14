# WorkHub Frontend Codegen Rules

## 1. Purpose
- Provide deterministic guidance so any engineer or AI assistant can generate production-ready React + TypeScript code that matches the WorkHub architecture and backend contracts.
- These rules complement the Frontend Development Plan and must be followed before submitting a PR or automated scaffold.

## 2. Baseline Stack Requirements
1. React 18.3+, TypeScript 5.5+, Vite 5.4+.
2. ESLint + Prettier must pass; prefer strict TypeScript options (`noImplicitAny`, `strictNullChecks`).
3. Use existing project dependencies (react-router, axios, Zustand, React Query, react-hook-form, zod, Tailwind, shadcn/ui) unless an addition is documented.

## 3. Directory & Naming Conventions
1. Feature code lives under `src/modules/<feature>/` with sub-folders `api`, `components`, `hooks`, `pages`, `types`, `validators`, and `signalr` when real-time is required.
2. Cross-cutting utilities stay inside `src/core`, `src/shared`, `src/store`, or `src/styles`.
3. Keep filenames PascalCase for components/pages, camelCase for hooks/utils, and kebab-case for plain assets.
4. Every new API file exports a typed client named `<feature>Api` or `<verb><Entity>` functions; avoid default exports for shared modules.

## 4. Component & Hook Standards
1. Function components only, defined as `const ComponentName: React.FC<Props> = () => { ... }`.
2. Custom hooks must start with `use` and live under the feature's `hooks` directory; they should never cause side effects on mount beyond data fetching/subscriptions.
3. Shared UI must be composed from `src/shared/components`; create new primitives there rather than re-implementing per module.
4. Keep components focused: container components fetch/manage data, presentational components receive data via props.

## 5. State, Data Fetching & Caching
1. Local component state via `useState`/`useReducer`; global client state via Zustand stores inside `src/store`.
2. Server data must use React Query hooks; configure caches with keys formatted as `['feature', params]`.
3. Derive all backend URLs from `config/api.config.ts` and reuse the shared Axios instance defined in `core/api/axios.config.ts` so interceptors fire consistently.

## 6. Forms & Validation
1. All forms use `react-hook-form` with `zodResolver`; schemas belong in `modules/<feature>/validators`.
2. Submit handlers must handle optimistic UI or loading states, display errors via shared `FormError` or toast helpers, and reset form state when appropriate.
3. Never manipulate DOM directly for validation feedback; rely on form state + Tailwind classes.

## 7. Real-Time Features
1. SignalR connections are configured inside `core/api/signalr.config.ts` and wrapped by feature-specific hooks (e.g., `useChatHub`).
2. Real-time hooks must auto-reconnect, expose `isConnected` flags, and clean up subscriptions on unmount.
3. Use immutable updates when appending incoming messages/notifications to local caches.

## 8. Styling, Layout & Theming
1. Tailwind + shadcn/ui are the default; always merge classes with `clsx`/`tailwind-merge` when composing conditional styles.
2. Respect CSS variables defined under `src/styles/themes`; never hard-code colors or spacing.
3. Layout primitives (AppLayout, Sidebar, Header) live under `shared/components/layout` and must wrap all authenticated pages.

## 9. Accessibility & Internationalization
1. Every interactive element requires ARIA labels or semantic HTML equivalents; align with WCAG 2.1 AA.
2. Strings belong in locale files under `public/locales`; components should grab translations via `react-i18next` hooks.
3. Keyboard navigation must be supported; never trap focus in dialogs without providing Escape/close handlers.

## 10. Testing & Quality Gates
1. Add unit tests for hooks/utilities when logic branches exist; place them next to the source file using `*.test.ts(x)` naming.
2. Critical flows (auth, tasks CRUD, chat messaging) must include integration tests once the testing framework lands; scaffold test IDs now to ease automation later.
3. Before merging, run `npm run lint`, `npm run test`, and `npm run build`; document any deviations in the PR description.

## 11. Delivery Checklist for Generated Code
- [ ] Files placed in the correct module folders with Pascal/camel naming.
- [ ] Types, validators, and API contracts align with the backend DTOs documented in `docs/modules/*`.
- [ ] State managed through approved hooks/stores; no direct mutation of React Query caches.
- [ ] UI matches the WorkHub component library and theme tokens.
- [ ] Forms validated with zod + react-hook-form and expose loading/error feedback.
- [ ] Real-time connections cleaned up properly.
- [ ] Translations and accessibility labels supplied.
- [ ] Tests or at least test stubs added when logic warrants it.

Apply these rules whenever creating scaffolding, writing specs for AI code generation, or reviewing automated output.
