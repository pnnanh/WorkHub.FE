/**
 * Avatar component with fallback initials
 */

import React from 'react';
import clsx from 'clsx';

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
};

const getInitials = (name?: string) => {
  if (!name) return '?';
  const parts = name.split(' ').filter(Boolean);
  if (!parts.length) return '?';
  const [first, second] = parts;
  return (first[0] + (second?.[0] || '')).toUpperCase();
};

export const Avatar: React.FC<AvatarProps> = ({ src, alt, name, size = 'md', className, ...props }) => {
  const initials = getInitials(name);

  return (
    <div
      className={clsx(
        'inline-flex items-center justify-center rounded-full bg-muted text-muted-foreground',
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {src ? (
        <img src={src} alt={alt || name || 'Avatar'} className="h-full w-full rounded-full object-cover" />
      ) : (
        <span className="font-semibold">{initials}</span>
      )}
    </div>
  );
};

export default Avatar;
