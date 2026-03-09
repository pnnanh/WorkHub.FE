/**
 * Checkbox component with custom styling and a11y support.
 */

import React from 'react';
import clsx from 'clsx';

export type CheckboxProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  uiSize?: 'sm' | 'md' | 'lg';
};

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, checked: controlledChecked, defaultChecked, onChange, id, error, uiSize = 'md', ...props }, ref) => {
    const [internalChecked, setInternalChecked] = React.useState(!!defaultChecked);
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const isControlled = controlledChecked !== undefined;
    const isChecked = isControlled ? !!controlledChecked : internalChecked;

    const sizeClasses = {
      sm: 'h-4 w-4',
      md: 'h-5 w-5',
      lg: 'h-6 w-6',
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) {
        setInternalChecked(e.target.checked);
      }
      onChange?.(e);
    };

    return (
      <div className="w-full">
        <label className={clsx('inline-flex cursor-pointer items-center gap-2', props.disabled && 'cursor-not-allowed opacity-60')}>
          <input
            id={inputId}
            type="checkbox"
            ref={ref}
            checked={isChecked}
            onChange={handleChange}
            className="peer sr-only"
            aria-invalid={!!error}
            aria-describedby={error ? `${inputId}-error` : undefined}
            {...props}
          />

          <span
            className={clsx(
              'relative inline-flex items-center justify-center rounded border transition-all duration-200',
              'border-(--input) bg-(--background)',
              'peer-focus-visible:ring-2 peer-focus-visible:ring-(--ring)/30 peer-focus-visible:ring-offset-2',
              'peer-checked:border-(--primary) peer-checked:bg-(--primary)',
              error && 'border-(--destructive)',
              sizeClasses[uiSize],
              className
            )}
          >
            <svg
              viewBox="0 0 20 20"
              aria-hidden="true"
              className="h-3.5 w-3.5 scale-75 text-(--primary-foreground) opacity-0 transition-all duration-200 peer-checked:scale-100 peer-checked:opacity-100"
              fill="currentColor"
            >
              <path d="M16.704 5.29a1 1 0 0 1 .006 1.414l-8.001 8.07a1 1 0 0 1-1.418.002L3.29 10.77a1 1 0 1 1 1.42-1.406l3.29 3.324 7.293-7.36a1 1 0 0 1 1.41-.038Z" />
            </svg>
          </span>

          {label ? <span className="text-sm text-(--foreground)">{label}</span> : null}
        </label>

        {error ? (
          <p id={`${inputId}-error`} className="mt-1 text-xs text-(--destructive)" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';

export default Checkbox;
