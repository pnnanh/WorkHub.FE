/**
 * Textarea with optional floating label.
 */

import React, { useId } from 'react';
import clsx from 'clsx';

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  error?: string;
};

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, id, value, defaultValue, error, rows = 4, ...props }, ref) => {
    const autoId = useId();
    const textareaId = id ?? autoId;
    const hasValue = `${value ?? defaultValue ?? ''}`.length > 0;

    return (
      <div className="w-full">
        <div className="relative">
          <textarea
            id={textareaId}
            ref={ref}
            value={value}
            defaultValue={defaultValue}
            rows={rows}
            placeholder=" "
            aria-invalid={!!error}
            aria-describedby={error ? `${textareaId}-error` : undefined}
            className={clsx(
              'peer w-full resize-y rounded-md border bg-(--background) px-4 py-3 text-(--foreground) outline-none transition-all duration-200',
              'border-(--input) focus:border-(--ring) focus:ring-2 focus:ring-(--ring)/20',
              'placeholder:text-(--muted-foreground) disabled:cursor-not-allowed disabled:opacity-60',
              error && 'border-(--destructive) focus:border-(--destructive) focus:ring-(--destructive)/20',
              className
            )}
            {...props}
          />

          {label && (
            <label
              htmlFor={textareaId}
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
          <p id={`${textareaId}-error`} className="mt-1 text-xs text-(--destructive)" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export default Textarea;
