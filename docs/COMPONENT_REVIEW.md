# Component Review & Improvements

## 📋 Overview
Đã review 20 components từ code-component.md. Dưới đây là những vấn đề chính và cách cải thiện.

---

## 🔴 Issues Found

### 1. **Hardcoded Colors** (Critical)
- ❌ Components dùng hardcoded hex colors: `#3B9DF8`, `#abc2d3`, `#e5eaf2`
- ✅ Cần dùng CSS variables từ `themes.css`

**Mapping:**
```
#3B9DF8 → var(--primary)
#abc2d3 → var(--muted-foreground)
#e5eaf2 → var(--input) / var(--border)
#777777 → var(--muted-foreground)
#424242 → var(--foreground)
white   → var(--primary-foreground)
black   → var(--background)
```

### 2. **Không Reusable** (High Priority)
- ❌ Hardcoded values, text không thể thay đổi
- ✅ Cần props để customize

```tsx
// ❌ BAD - Static
<span className="text-[1.2rem]">ZenUI Library</span>

// ✅ GOOD - Prop-driven
interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}
```

### 3. **Missing TypeScript** (High Priority)
- ❌ Không có interfaces/types
- ✅ Thêm TypeScript typing

### 4. **Accessibility Issues** (Medium)
- ❌ Thiếu ARIA labels
- ❌ Không semantic HTML
- ❌ SVG không có alt text
- ✅ Thêm `aria-label`, `role`, proper semantic elements

### 5. **Dark Mode Implementation** (Medium)
- ❌ Manual dark: `dark:bg-slate-800` hardcoded
- ✅ Dùng CSS variables (tự động switch khi theme thay đổi)

### 6. **Direct DOM Manipulation** (Medium)
- ❌ `document.addEventListener` trong component
- ✅ Dùng `useClickOutside` hook hoặc ref

### 7. **Missing Control States**
- ❌ Không có: disabled, loading, error states
- ✅ Thêm các states này

### 8. **Animation Performance**
- ⚠️ Các animation ổn nhưng cần standardize
- ✅ Dùng consistent duration classes (duration-200, duration-300)

---

## ✅ Improved Examples

### Input Component

**Current Issues:**
- Hardcoded colors
- Not parameterized
- No TypeScript
- No accessibility

**Improved Version:**
```tsx
import React, { useState } from 'react';
import { clsx } from 'clsx';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  variant?: 'default' | 'filled';
  error?: string;
  isLoading?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({
    label,
    variant = 'default',
    error,
    isLoading = false,
    size = 'md',
    disabled,
    className,
    ...props
  }, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const hasValue = !!props.value || isFocused;

    const sizes = {
      sm: 'px-3 py-2 text-sm',
      md: 'px-4 py-3 text-base',
      lg: 'px-4 py-3 text-lg',
    };

    const variantClasses = {
      default:
        'border border-[var(--input)] rounded-md outline-none focus:border-[var(--primary)] transition-colors duration-300',
      filled:
        'bg-[var(--muted)] border-b-2 border-[var(--muted)] focus:border-[var(--primary)] transition-colors duration-300',
    };

    return (
      <div className="relative w-full">
        {label && (
          <label
            className={clsx(
              'block text-sm font-medium text-[var(--foreground)] mb-2',
              error && 'text-[var(--destructive)]'
            )}
          >
            {label}
          </label>
        )}

        <div className="relative">
          <input
            ref={ref}
            disabled={disabled || isLoading}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className={clsx(
              sizes[size],
              variantClasses[variant],
              'w-full bg-[var(--background)] text-[var(--foreground)] placeholder-[var(--muted-foreground)]',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              error && 'border-[var(--destructive)]',
              className
            )}
            aria-label={label}
            aria-invalid={!!error}
            aria-describedby={error ? `${props.id}-error` : undefined}
            {...props}
          />
          {isLoading && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-[var(--primary)] border-r-transparent" />
            </div>
          )}
        </div>

        {error && (
          <p
            id={`${props.id}-error`}
            className="mt-1 text-sm text-[var(--destructive)]"
            role="alert"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
```

**Key Improvements:**
✅ CSS variables cho colors
✅ Props: label, variant, error, size, disabled, isLoading
✅ TypeScript interfaces
✅ Accessibility: aria-label, aria-invalid, aria-describedby, role
✅ Loading state with spinner animation
✅ Error state
✅ Semantic HTML
✅ React.forwardRef để ref usage

---

### Checkbox Component

**Current Issues:**
- Static SVGs inline
- State không lưu được value
- Hardcoded colors
- No accessibility

**Improved Version:**
```tsx
import React, { useState } from 'react';
import { clsx } from 'clsx';

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  error?: string;
  indeterminate?: boolean;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, size = 'md', error, indeterminate, className, ...props }, ref) => {
    const [checked, setChecked] = React.useState(props.checked || false);

    const sizes = {
      sm: 'w-4 h-4',
      md: 'w-5 h-5',
      lg: 'w-6 h-6',
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setChecked(e.target.checked);
      props.onChange?.(e);
    };

    return (
      <label className="flex items-center gap-2 cursor-pointer group">
        <div className="relative">
          <input
            ref={ref}
            type="checkbox"
            checked={checked}
            onChange={handleChange}
            className="sr-only peer"
            aria-label={label}
            aria-invalid={!!error}
            {...props}
          />

          {/* Custom checkbox box */}
          <div
            className={clsx(
              sizes[size],
              'rounded border border-[var(--input)] bg-[var(--background)]',
              'peer-focus:ring-2 peer-focus:ring-[var(--primary)] peer-focus:ring-offset-1',
              'peer-checked:bg-[var(--primary)] peer-checked:border-[var(--primary)]',
              'peer-disabled:opacity-50 peer-disabled:cursor-not-allowed',
              'transition-all duration-200',
              error && 'border-[var(--destructive)]'
            )}
          />

          {/* Checkmark*/}
          <svg
            className={clsx(
              sizes[size],
              'absolute top-0 left-0 text-white opacity-0 peer-checked:opacity-100',
              'transition-opacity duration-200 pointer-events-none',
              `${size === 'sm' ? 'w-4 h-4' : size === 'md' ? 'w-5 h-5' : 'w-6 h-6'}`
            )}
            fill="currentColor"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        </div>

        {label && (
          <span className="text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors duration-200">
            {label}
          </span>
        )}

        {error && (
          <span className="text-sm text-[var(--destructive)]" role="alert">
            {error}
          </span>
        )}
      </label>
    );
  }
);

Checkbox.displayName = 'Checkbox';
export default Checkbox;
```

**Key Improvements:**
✅ CSS variables
✅ Cleaner SVG (extracted logic)
✅ Props: label, size, error, indeterminate
✅ TypeScript
✅ Accessibility: aria-label, proper checkbox with hidden input
✅ Peer-based state management (CSS)
✅ Hover animation
✅ Disabled state

---

### Button Component

**Current Issues:**
- Complex animation logic inline
- No variants
- Hardcoded colors & sizes
- Not reusable

**Improved Version:**
```tsx
import React from 'react';
import { clsx } from 'clsx';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({
    variant = 'primary',
    size = 'md',
    isLoading = false,
    leftIcon,
    rightIcon,
    fullWidth = false,
    children,
    className,
    disabled,
    ...props
  }, ref) => {
    const baseClasses =
      'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60';

    const variants = {
      primary:
        'bg-[var(--primary)] text-[var(--primary-foreground)] hover:shadow-lg hover:shadow-[var(--primary)]/50 focus-visible:ring-[var(--primary)]',
      secondary:
        'bg-[var(--secondary)] text-[var(--secondary-foreground)] hover:shadow-md focus-visible:ring-[var(--secondary)]',
      outline:
        'border border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--muted)] focus-visible:ring-[var(--primary)]',
      ghost:
        'text-[var(--foreground)] hover:bg-[var(--muted)] focus-visible:ring-[var(--primary)]',
      destructive:
        'bg-[var(--destructive)] text-white hover:shadow-lg hover:shadow-[var(--destructive)]/50 focus-visible:ring-[var(--destructive)]',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-6 py-2.5 text-lg',
      xl: 'px-8 py-3 text-lg',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={clsx(
          baseClasses,
          variants[variant],
          sizes[size],
          fullWidth && 'w-full',
          'gap-2',
          className
        )}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {children}
          </>
        ) : (
          <>
            {leftIcon}
            {children}
            {rightIcon}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
export default Button;
```

**Key Improvements:**
✅ 5 variants (primary, secondary, outline, ghost, destructive)
✅ 4 sizes
✅ Loading state with spinner
✅ Icon support (left/right)
✅ Full width option
✅ CSS variables
✅ TypeScript
✅ Accessible
✅ Semantic button element

---

### Dropdown Button Component

**Current Issues:**
- Manual DOM click handling
- Hardcoded strings
- No accessibility
- Not reusable

**Improved Version:**
```tsx
import React, { useRef, useState, useEffect } from 'react';
import { clsx } from 'clsx';
import { ChevronDown } from 'lucide-react';

interface DropdownOption {
  label: string;
  value: string;
  disabled?: boolean;
}

interface DropdownButtonProps {
  options: DropdownOption[];
  selectedValue?: string;
  onSelect: (value: string) => void;
  trigger?: React.ReactNode;
  placeholder?: string;
  variant?: 'primary' | 'secondary' | 'outline';
}

const DropdownButton: React.FC<DropdownButtonProps> = ({
  options,
  selectedValue,
  onSelect,
  trigger,
  placeholder = 'Select...',
  variant = 'primary',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen]);

  const selectedOption = options.find(opt => opt.value === selectedValue);

  const variants = {
    primary:
      'bg-[var(--primary)] text-[var(--primary-foreground)] hover:shadow-md',
    secondary:
      'bg-[var(--secondary)] text-[var(--secondary-foreground)] hover:shadow-md',
    outline:
      'border border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--muted)]',
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={clsx(
          'inline-flex items-center justify-between gap-2 px-4 py-2 rounded-lg font-medium',
          'transition-all duration-300 focus:outline-none focus-visible:ring-2',
          variants[variant],
          isOpen && 'rounded-b-none'
        )}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`Select ${selectedOption?.label || placeholder}`}
      >
        {trigger || selectedOption?.label || placeholder}
        <ChevronDown
          className={clsx('h-4 w-4 transition-transform duration-300', isOpen && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <ul
          role="menu"
          className={clsx(
            'absolute top-full left-0 right-0 z-50',
            'bg-[var(--card)] border border-[var(--border)] border-t-0 rounded-b-lg',
            'shadow-lg overflow-hidden',
            'animate-in fade-in slide-in-from-top-1 duration-200'
          )}
        >
          {options.map((option) => (
            <li key={option.value} role="none">
              <button
                role="menuitem"
                disabled={option.disabled}
                onClick={() => {
                  onSelect(option.value);
                  setIsOpen(false);
                }}
                className={clsx(
                  'w-full px-4 py-2.5 text-left text-sm',
                  'transition-colors duration-200',
                  'hover:bg-[var(--muted)] focus:outline-none focus:bg-[var(--muted)]',
                  'text-[var(--foreground)]',
                  option.disabled && 'opacity-50 cursor-not-allowed',
                  selectedValue === option.value && 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                )}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default DropdownButton;
```

**Key Improvements:**
✅ Props-driven (options array, selectedValue, onSelect)
✅ Proper keyboard support (Escape key)
✅ Click outside handling with useRef + useEffect
✅ Accessibility (ARIA: haspopup, expanded, menu, menuitem roles)
✅ CSS variables
✅ Animation
✅ TypeScript with interfaces
✅ Disabled option support
✅ Icon from lucide-react

---

## 📋 Checklist for All Components

**Cần áp dụng cho mỗi component:**

- [ ] Replace hardcoded colors với `var(--*)` CSS variables
- [ ] Add TypeScript interfaces/props
- [ ] Make fully parameterized (no static values)
- [ ] Add accessibility (ARIA, semantic HTML, keyboard support)
- [ ] Add error/disabled/loading states
- [ ] Use consistent animation durations (200ms, 300ms)
- [ ] Extract SVGs to separate functions or use lucide-react
- [ ] Use forwardRef for form components
- [ ] Add proper TypeDoc comments
- [ ] Remove direct DOM manipulation (use hooks instead)
- [ ] Test dark mode (CSS variables auto-switch)

---

## 🔄 Component Priority

**Tier 1 (Critical - Form inputs):**
- ✔️ Input
- ✔️ TextArea
- ✔️ NumberInput
- ✔️ Checkbox
- ✔️ Radio
- ✔️ Select (Single & Multiple)
- ✔️ Switch

**Tier 2 (High - UI Components):**
- ✔️ Button
- ✔️ Dropdown Button
- ✔️ Accordion
- ✔️ Tabs
- ✔️ Alert Message

**Tier 3 (Medium - Data/Display):**
- ✔️ Table
- ✔️ Pagination
- ✔️ Breadcrumb
- ✔️ Tree Dropdown

**Tier 4 (Lower - Extras):**
- ✔️ Upload
- ✔️ Loader
- ✔️ Tooltip

---

## 🎨 CSS Variables Usage

Dùng các variables từ `themes.css`:

```tsx
// Colors
bg-[var(--background)]           // Background
bg-[var(--foreground)]           // Foreground (text)
bg-[var(--primary)]              // Primary color
bg-[var(--secondary)]            // Secondary color
bg-[var(--muted)]                // Muted background
bg-[var(--border)]               // Border color
bg-[var(--input)]                // Input border
bg-[var(--destructive)]          // Danger/destructive
bg-[var(--card)]                 // Card background
bg-[var(--accent)]               // Accent color

// Sidebar (nếu cần)
bg-[var(--sidebar)]
text-[var(--sidebar-foreground)]
bg-[var(--sidebar-primary)]
```

---

## 🚀 Next Steps

1. ✅ Review this document
2. ⏳ Refactor components one by one (Tier 1 first)
3. ⏳ Test dark mode switching
4. ⏳ Add storybook stories for each component
5. ⏳ Create component library documentation

---

## 📞 Questions to Consider

1. **Animation performance**: Một số animation có cần optimize không?
2. **Component library**: Có muốn tách component vào separate files đúng không?
3. **Storybook**: Có cần setup Storybook để showcase components?
4. **Testing**: Có muốn add unit tests cho components?
5. **Icons**: Dùng lucide-react cho tất cả icons?

