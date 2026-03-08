/**
 * Spinner component with smooth animations and theme colors
 */

import React from 'react';
import clsx from 'clsx';

export interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: number;
  thickness?: number;
  variant?: 'default' | 'primary' | 'secondary';
}

export const Spinner: React.FC<SpinnerProps> = ({ 
  size = 24, 
  thickness = 3, 
  className, 
  variant = 'primary',
  ...props 
}) => {
  const style = {
    width: `${size}px`,
    height: `${size}px`,
    borderWidth: `${thickness}px`,
  } as React.CSSProperties;

  const colorClass = {
    default: 'border-(--border) border-t-(--foreground)',
    primary: 'border-(--muted) border-t-(--primary)',
    secondary: 'border-(--muted) border-t-(--secondary)',
  };

  return (
    <div
      className={clsx(
        'inline-block animate-spin rounded-full border-solid',
        colorClass[variant],
        className
      )}
      style={style}
      {...props}
    />
  );
};

export default Spinner;
