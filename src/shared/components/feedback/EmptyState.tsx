/**
 * EmptyState component with animations and theme colors
 */

import React from 'react';
import clsx from 'clsx';
import { Button } from '../ui/Button';
import { MdOutlineInfo } from 'react-icons/md';

export interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
  variant?: 'default' | 'minimal';
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  icon,
  variant = 'default',
}) => {
  if (variant === 'minimal') {
    return (
      <div className="py-6 px-4 text-center">
        <p className="text-sm text-(--muted-foreground) dark:text-slate-400">
          {title}
        </p>
      </div>
    );
  }

  return (
    <div
      className={clsx(
        'flex min-h-75 flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed p-8 text-center',
        'border-(--border) dark:border-slate-700 bg-(--muted) dark:bg-slate-900/50',
        'animate-in fade-in-0 duration-300'
      )}
    >
      {icon ? (
        <div className="text-5xl text-(--muted-foreground) dark:text-slate-500 opacity-50">
          {icon}
        </div>
      ) : (
        <MdOutlineInfo className="text-5xl text-(--muted-foreground) dark:text-slate-500 opacity-50" />
      )}

      <div className="flex flex-col gap-2">
        <h3 className="text-lg font-semibold text-(--foreground) dark:text-white">
          {title}
        </h3>
        {description && (
          <p className="text-sm text-(--muted-foreground) dark:text-slate-400 max-w-sm">
            {description}
          </p>
        )}
      </div>

      {actionLabel && onAction && (
        <Button
          size="sm"
          variant="primary"
          onClick={onAction}
          className="mt-2"
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
