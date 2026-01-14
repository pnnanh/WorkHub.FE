/**
 * Radio button component
 */

import React from 'react';
import clsx from 'clsx';

export type RadioProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(({ className, ...props }, ref) => {
  return (
    <input
      type="radio"
      ref={ref}
      className={clsx(
        'h-4 w-4 border border-slate-300 text-slate-900 focus:ring-2 focus:ring-slate-500 focus:ring-offset-1',
        className
      )}
      {...props}
    />
  );
});

Radio.displayName = 'Radio';

export default Radio;
