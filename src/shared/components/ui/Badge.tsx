/**
 * Badge component with smooth animations and theme colors
 */

import React from 'react';
import clsx from 'clsx';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'destructive' | 'primary' | 'secondary';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const badgeClasses: Record<BadgeVariant, string> = {
  default: 'bg-muted text-foreground',
  primary: 'bg-primary/15 text-primary',
  secondary: 'bg-secondary/20 text-secondary',
  success: 'bg-secondary/20 text-secondary',
  warning: 'bg-accent text-accent-foreground',
  danger: 'bg-destructive/15 text-destructive',
  destructive: 'bg-destructive/15 text-destructive',
  info: 'bg-primary/15 text-primary',
};

export const Badge: React.FC<BadgeProps> = ({ className, variant = 'default', children, ...props }) => (
  <span
    className={clsx(
      'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold',
      'transition-all duration-300 hover:scale-105',
      badgeClasses[variant],
      className
    )}
    {...props}
  >
    {children}
  </span>
);

export default Badge;
