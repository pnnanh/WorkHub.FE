/**
 * Alert component
 */

import React from 'react';
import clsx from 'clsx';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  title?: string;
  description?: string;
}

const alertClasses: Record<AlertVariant, string> = {
  info: 'border-blue-200 bg-blue-50 text-blue-900',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
  error: 'border-red-200 bg-red-50 text-red-900',
};

export const Alert: React.FC<AlertProps> = ({ variant = 'info', title, description, className, children, ...props }) => (
  <div
    className={clsx('rounded-lg border px-4 py-3 text-sm', alertClasses[variant], className)}
    role="alert"
    {...props}
  >
    {title && <div className="font-semibold">{title}</div>}
    {description && <div className="mt-1 text-sm">{description}</div>}
    {children}
  </div>
);

export default Alert;
