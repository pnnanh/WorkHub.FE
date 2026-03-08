/**
 * Label component with theme colors
 */

import React from 'react';
import clsx from 'clsx';

export type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement>;

export const Label: React.FC<LabelProps> = ({ className, children, ...props }) => {
  return (
    <label
      className={clsx(
        'text-sm font-semibold text-foreground transition-colors duration-200',
        className
      )}
      {...props}
    >
      {children}
    </label>
  );
};

export default Label;
