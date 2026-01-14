/**
 * Simple tooltip using title attribute fallback
 */

import React from 'react';
import clsx from 'clsx';

export interface TooltipProps {
  content: string;
  children: React.ReactElement;
  className?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({ content, children, className }) => {
  return (
    <span className={clsx('inline-block', className)} title={content}>
      {children}
    </span>
  );
};

export default Tooltip;
