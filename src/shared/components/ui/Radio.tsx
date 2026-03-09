/**
 * Radio with custom styling and a11y support.
 */

import React from 'react';
import clsx from 'clsx';

export type RadioProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  uiSize?: 'sm' | 'md' | 'lg';
};

export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(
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

    const dotSizeClasses = {
      sm: 'h-2 w-2',
      md: 'h-2.5 w-2.5',
      lg: 'h-3 w-3',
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
            type="radio"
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
              'inline-flex items-center justify-center rounded-full border transition-all duration-200',
              'border-(--input) bg-(--background)',
              'peer-focus-visible:ring-2 peer-focus-visible:ring-(--ring)/30 peer-focus-visible:ring-offset-2',
              'peer-checked:border-(--primary)',
              error && 'border-(--destructive)',
              sizeClasses[uiSize],
              className
            )}
          >
            <span
              className={clsx(
                'rounded-full bg-(--primary) opacity-0 transition-all duration-150 peer-checked:opacity-100',
                dotSizeClasses[uiSize]
              )}
            />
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

Radio.displayName = 'Radio';

export default Radio;
