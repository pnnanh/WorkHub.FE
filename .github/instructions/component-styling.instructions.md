---
description: "Use when building UI components, writing Tailwind classes, consuming shared components, or creating new reusable UI building blocks. Covers clsx usage, CSS variable tokens, variant patterns, and shared component structure."
applyTo: "src/**/*.ts, src/**/*.tsx"
---

# Component & Styling Conventions

## Tailwind & Class Merging

- Use `clsx` for conditional class merging — import from `'clsx'`
- Reference design tokens via CSS variables: `bg-(--primary)`, `text-(--foreground)`, `border-(--border)`
- Define variant and size lookup objects, merge with `clsx` in render

```typescript
import clsx from 'clsx';

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'border border-(--primary) bg-(--primary) text-(--primary-foreground) hover:bg-(--background) hover:text-(--primary)',
  secondary: 'bg-(--secondary) text-(--secondary-foreground) hover:opacity-90',
  outline: 'border border-(--border) text-(--foreground) hover:bg-(--muted)',
  ghost: 'text-(--foreground) hover:bg-(--muted)',
  destructive: 'bg-(--destructive) text-white hover:opacity-90',
};

// In render:
<button className={clsx(baseClasses, sizeClasses[size], variantClasses[variant], className)} />
```

## Available CSS Variable Tokens

| Token | Use |
|-------|-----|
| `--primary` / `--primary-foreground` | Primary brand color |
| `--secondary` / `--secondary-foreground` | Secondary actions |
| `--background` / `--foreground` | Page background / text |
| `--muted` / `--muted-foreground` | Subtle backgrounds / secondary text |
| `--border` | Borders and dividers |
| `--destructive` | Delete / danger actions |

## Shared Component Catalogue

Always import from the top-level barrel `src/shared/components/index.ts` or from the sub-module barrels (`ui/index.ts`, `forms/index.ts`, `feedback/index.ts`). Never import directly from individual component files (e.g. `ui/Button/Button.tsx`).

### Base UI (`src/shared/components/ui/`)

| Component | Props / Variants |
|-----------|-----------------|
| `Button` | `variant`: primary, secondary, outline, ghost, destructive · `size`: sm, md, lg · `isLoading` |
| `Input` | Standard text input with `label` |
| `Select` | Dropdown select |
| `Textarea` | Multi-line input |
| `Modal` | Controlled open/close modal |
| `Card` / `CardHeader` / `CardContent` / `CardTitle` | Compound layout card |
| `Alert` | `variant`: error, warning, success, info · `description` |
| `Badge` | Status / label chip |
| `Spinner` / `Loader` | Loading indicator |
| `Pagination` | Page navigation |
| `Table` | Data table |

### Form Components (`src/shared/components/forms/`)

Integrate with `react-hook-form` via `Controller` internally.

| Component | Use For |
|-----------|---------|
| `FormInput` | Text inputs bound to RHF `control` |
| `FormSelect` | Select bound to RHF `control` |
| `FormTextarea` | Textarea bound to RHF `control` |
| `FormCheckbox` | Checkbox bound to RHF `control` |
| `FormError` | Displays a single error string |

### Feedback (`src/shared/components/feedback/`)

| Component | Use For |
|-----------|---------|
| `EmptyState` | Empty list / no data screens |
| `ErrorBoundary` | Catch and display render errors |
| `Toast` | Transient notification messages |

## Building New Shared Components

- Export from the appropriate `index.ts` barrel (`ui/index.ts`, `forms/index.ts`, etc.)
- Export both the component and its props type
- Accept a `className` prop for consumer overrides; merge with `clsx`
- Spread remaining props (`...rest`) onto the root HTML element so consumers can pass aria attributes, data attributes, and native event handlers without requiring explicit prop declarations
- Use `React.forwardRef` when the component wraps an HTML element
- Include appropriate ARIA attributes on interactive elements (e.g. `aria-label`, `role`, `aria-disabled`). Components wrapping native HTML controls must not suppress native accessibility semantics.

```typescript
// index.ts barrel
export { default as Button } from './Button';
export type { ButtonProps } from './Button';
```

## Rules

- Do NOT use hardcoded hex/rgb color values — always use CSS variable tokens
- Do NOT import shared components from deep paths — use the module's `index.ts`
- Do NOT duplicate base UI elements — check the catalogue before creating a new component. If an existing component covers 80%+ of the use-case, extend it via additional props or variants rather than creating a new component. Only create a new shared component when no catalogue entry is a reasonable fit.
- Do NOT use `cn()` — this codebase uses `clsx()` directly
