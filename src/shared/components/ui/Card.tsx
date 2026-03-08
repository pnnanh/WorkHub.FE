/**
 * Card component with slots and smooth animations
 */

import React from 'react';
import clsx from 'clsx';

export type CardProps = React.HTMLAttributes<HTMLDivElement>;

export const Card: React.FC<CardProps> = ({ className, children, ...props }) => (
  <div
    className={clsx(
      'rounded-xl border border-border bg-card shadow-sm hover:shadow-md transition-all duration-300 hover:border-primary',
      className
    )}
    {...props}
  >
    {children}
  </div>
);

export const CardHeader: React.FC<CardProps> = ({ className, children, ...props }) => (
  <div className={clsx('border-b border-border px-6 py-4', className)} {...props}>
    {children}
  </div>
);

export const CardTitle: React.FC<CardProps> = ({ className, children, ...props }) => (
  <h3 className={clsx('text-base font-semibold text-foreground', className)} {...props}>
    {children}
  </h3>
);

export const CardDescription: React.FC<CardProps> = ({ className, children, ...props }) => (
  <p className={clsx('text-sm text-muted-foreground', className)} {...props}>
    {children}
  </p>
);

export const CardContent: React.FC<CardProps> = ({ className, children, ...props }) => (
  <div className={clsx('px-6 py-4', className)} {...props}>
    {children}
  </div>
);

export const CardFooter: React.FC<CardProps> = ({ className, children, ...props }) => (
  <div className={clsx('border-t border-border px-6 py-4', className)} {...props}>
    {children}
  </div>
);

export default Card;
