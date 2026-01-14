/**
 * Label component
 */

import React from 'react';
import clsx from 'clsx';

export type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement>;

export const Label: React.FC<LabelProps> = ({ className, children, ...props }) => {
  return (
    <label className={clsx('text-sm font-medium text-slate-700', className)} {...props}>
      {children}
    </label>
  );
};

export default Label;
