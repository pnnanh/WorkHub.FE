/**
 * Card component with slots
 */

import React from 'react';
import clsx from 'clsx';

export type CardProps = React.HTMLAttributes<HTMLDivElement>;

export const Card: React.FC<CardProps> = ({ className, children, ...props }) => (
  <div
    className={clsx('rounded-xl border border-slate-200 bg-white shadow-sm', className)}
    {...props}
  >
    {children}
  </div>
);

export const CardHeader: React.FC<CardProps> = ({ className, children, ...props }) => (
  <div className={clsx('border-b border-slate-200 px-6 py-4', className)} {...props}>
    {children}
  </div>
);

export const CardTitle: React.FC<CardProps> = ({ className, children, ...props }) => (
  <h3 className={clsx('text-base font-semibold text-slate-900', className)} {...props}>
    {children}
  </h3>
);

export const CardDescription: React.FC<CardProps> = ({ className, children, ...props }) => (
  <p className={clsx('text-sm text-slate-600', className)} {...props}>
    {children}
  </p>
);

export const CardContent: React.FC<CardProps> = ({ className, children, ...props }) => (
  <div className={clsx('px-6 py-4', className)} {...props}>
    {children}
  </div>
);

export const CardFooter: React.FC<CardProps> = ({ className, children, ...props }) => (
  <div className={clsx('border-t border-slate-200 px-6 py-4', className)} {...props}>
    {children}
  </div>
);

export default Card;
