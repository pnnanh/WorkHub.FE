import React from 'react';
import clsx from 'clsx';

interface SkeletonProps {
  className?: string;
}

/**
 * Skeleton loading placeholder — renders a shimmer animation in the shape
 * defined by className.  Use in place of inline "Loading…" text to give
 * users a visual preview of the content about to arrive.
 */
export const Skeleton: React.FC<SkeletonProps> = ({ className }) => {
  return (
    <div
      className={clsx('animate-pulse rounded-md bg-muted', className)}
      aria-hidden="true"
    />
  );
};

export type { SkeletonProps };
