/**
 * Input with optional floating label.
 */

import React, { useId } from 'react';
import clsx from 'clsx';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, id, type = 'text', error, value, defaultValue, ...props }, ref) => {
    const autoId = useId();
    const inputId = id ?? autoId;
    const hasValue = `${value ?? defaultValue ?? ''}`.length > 0;

    return (
      <div className="w-full">
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            type={type}
            value={value}
            defaultValue={defaultValue}
            placeholder=" "
            aria-invalid={!!error}
            aria-describedby={error ? `${inputId}-error` : undefined}
            className={clsx(
              'peer w-full rounded-md border bg-(--background) px-4 py-3 text-(--foreground) outline-none transition-all duration-200',
              'placeholder:text-(--muted-foreground)',
              'border-(--input) focus:border-(--ring) focus:ring-2 focus:ring-(--ring)/20',
              'disabled:cursor-not-allowed disabled:opacity-60',
              error && 'border-(--destructive) focus:border-(--destructive) focus:ring-(--destructive)/20',
              className
            )}
            {...props}
          />

          {label && (
            <label
              htmlFor={inputId}
              className={clsx(
                'pointer-events-none absolute left-3 origin-left bg-(--background) px-1 text-xs font-medium transition-all duration-200',
                '-top-2 scale-90 text-(--primary)',
                'peer-placeholder-shown:top-3 peer-placeholder-shown:left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:bg-transparent peer-placeholder-shown:px-0 peer-placeholder-shown:text-sm peer-placeholder-shown:font-normal peer-placeholder-shown:text-(--muted-foreground)',
                'peer-focus:-top-2 peer-focus:left-3 peer-focus:scale-90 peer-focus:bg-(--background) peer-focus:px-1 peer-focus:text-xs peer-focus:font-medium peer-focus:text-(--primary)',
                hasValue && '-top-2 left-3 scale-90 bg-(--background) px-1 text-xs font-medium text-(--primary)'
              )}
            >
              {label}
            </label>
          )}
        </div>

        {error ? (
          <p id={`${inputId}-error`} className="mt-1 text-xs text-(--destructive)" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;

