/**
 * Button component with variants, sizes and beautiful animations
 */

import React from 'react';
import clsx from 'clsx';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const baseClasses =
  'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60';

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'px-6 py-2 border border-(--primary) bg-(--primary) text-(--primary-foreground) hover:bg-(--background) hover:text-(--primary) hover:border-(--primary) focus-visible:ring-(--primary) dark:hover:bg-transparent transition-all duration-300',

  secondary:
    'px-6 py-2 bg-(--secondary) text-(--secondary-foreground) hover:opacity-90 focus-visible:ring-(--secondary) transition-all duration-300',

  outline:
    'px-6 py-2 border border-(--border) text-(--foreground) hover:bg-(--muted) focus-visible:ring-(--primary) transition-all duration-300',

  ghost:
    'px-6 py-2 text-(--foreground) hover:bg-(--muted) focus-visible:ring-(--primary) transition-all duration-300',

  destructive:
    'px-6 py-2 bg-(--destructive) text-white hover:opacity-90 focus-visible:ring-(--destructive) transition-all duration-300',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 text-sm',
  md: 'h-10 text-sm',
  lg: 'h-11 text-base',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        className={clsx(baseClasses, sizeClasses[size], variantClasses[variant], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <span
            className={clsx(
              'mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent'
            )}
          />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
