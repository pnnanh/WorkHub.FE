/**
 * Checkbox component
 */

import React from 'react';
import clsx from 'clsx';

export type CheckboxProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(({ className, ...props }, ref) => {
  return (
    <input
      type="checkbox"
      ref={ref}
      className={clsx(
        'h-4 w-4 rounded border border-slate-300 text-slate-900 focus:ring-2 focus:ring-slate-500 focus:ring-offset-1',
        className
      )}
      {...props}
    />
  );
});

Checkbox.displayName = 'Checkbox';

export default Checkbox;
