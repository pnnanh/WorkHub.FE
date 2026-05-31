---
description: "Generate WorkHub feature code (components, hooks, API functions, modules, validators) following all project conventions, architecture patterns, testing standards, and with passing builds"
agent: "Expert React Frontend Engineer"
---

# Generate WorkHub Feature Code

You are helping implement WorkHub frontend features. The generated code must follow all project guidelines, conventions, and architectural patterns.

## Priority Order

If any requirement must be omitted due to scope, deprioritize in this order (last = drop first): (1) VI locale file, (2) integration tests, (3) unit tests, (4) i18n keys, (5) core implementation. Never omit the core implementation or TypeScript types.

## Context

- **Project**: WorkHub Frontend (React 19.2 + TypeScript + Tailwind)
- **Architecture**: Modular layered with feature isolation
- **Quality Gate**: All components, hooks, API functions, and validators must have colocated tests in a `__tests__/` directory. Locale files and type-only files do not require tests.

## Core Requirements

### 1. Architecture Compliance
- Place code in appropriate module under `src/modules/<feature>/` OR `src/core/` OR `src/shared/`. If the correct placement is ambiguous, output the code with your chosen path and explicitly justify the placement decision with one sentence referencing the dependency direction rule.
- Respect dependency direction: `pages → hooks → api` and `components → shared`
- Enforce feature isolation: use public module APIs (index.ts exports)
- Follow state ownership rules: React Query (server state), Zustand (app-wide), Context (cross-cutting), component state (local UI)

**Reference**: [GUIDELINES.md](../../docs/GUIDELINES.md), [ARCHITECTURE.md](../../docs/ARCHITECTURE.md)

If a referenced document is not available in context, explicitly state which document is missing and list the assumptions you are making in its place before generating code.

### 2. Code Style & Naming
- Use TypeScript strict mode (per tsconfig.json)
- Components & pages: `PascalCase`
- Hooks: `use<Feature><Concern>` (e.g., `useTaskFilters`)
- API functions: `verb + resource` (e.g., `getTasks`, `createTask`)
- Keep imports clean; prefer module exports over deep imports

**Reference**: [copilot-instructions.md](../copilot-instructions.md), Code Style section

### 3. React Query (Server State)
- Query keys: `['feature', 'resource']` or `['feature', 'resource', id]` (structured & stable). For filtered or paginated queries, append a params object as the last element: `['feature', 'resource', params]` where params is a stable, serializable object.
- Use `useApiQuery` wrapper in hooks
- Use `useApiMutation` wrapper for mutations
- Properly invalidate queries on mutations

**Reference**: [api-react-query.instructions.md](../../.github/instructions/api-react-query.instructions.md)

### 4. Forms & Validation
- Use `react-hook-form` + `zod` validators
- Colocate validators in `<feature>/validators/` directory
- Use Controller for custom components
- Map server validation errors to form fields
- Zod schemas must return translation key strings as error messages (e.g., `{ message: "validation.required" }`), which are then passed through `t()` at the form field display layer. Do not call `t()` inside the schema definition.

**Reference**: [form-conventions.instructions.md](../../.github/instructions/form-conventions.instructions.md)

### 5. Styling
- Use Tailwind CSS with existing design tokens/CSS variables
- Use `clsx` for conditional classes
- Consume shared components from `src/shared/components/`
- Follow existing variant patterns

**Reference**: [component-styling.instructions.md](../../.github/instructions/component-styling.instructions.md)

### 6. Internationalization (i18n)
- No hardcoded user-facing strings
- Use `useTranslation()` hook with proper namespace
- Store keys in `public/locales/en/` and `public/locales/vi/`
- Use i18n-aware validators

**Reference**: [i18n.instructions.md](../../.github/instructions/i18n.instructions.md)

### 7. Error Handling
- Handle API errors with proper error codes and messages
- Show user-friendly errors while preserving backend error codes
- Map validation errors from server to form fields
- Use toast/alert components consistently

**Reference**: [error-handling.instructions.md](../../.github/instructions/error-handling.instructions.md)

### 8. Testing
- Colocate tests with features in `__tests__/` directory
- Use Vitest + testing-library for components
- Mock API calls with MSW
- Use custom render utilities from test-utils.tsx
- Test React Query hooks, form validation, and error paths

**Reference**: [testing-conventions.instructions.md](../../.github/instructions/testing-conventions.instructions.md)

## Generation Workflow

1. **Analyze Context**: Understand the feature scope, module placement, and dependencies. Before generating a new file, state which existing files (if any) you are modifying and why a new file is needed instead of extending an existing one. If modifying an existing file, show only the diff-relevant sections with clear `// ... existing code` markers.
2. **Generate Core Code**: Component/hook/API function with proper typing and patterns
3. **Add Tests**: Unit and integration tests following project conventions
4. **Add i18n**: Translation keys and locale files (EN + VI)
5. **Validate**: Ensure TypeScript strict mode compliance and build success

## Expected Output

- Complete, working code with tests
- All files follow naming and structure conventions
- Build passes: `npm run build`
- Lint passes: `npm run lint`
- Tests pass: `npm run test`
- No type errors or warnings

## When to Use This Prompt

- Creating new React components
- Building feature hooks and API functions
- Adding validators and form logic
- Implementing new modules or features
- Extending existing modules with new capabilities
