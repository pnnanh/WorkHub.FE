/**
 * Tooltip component with smooth animations and theme colors
 */

import React, { useState } from 'react';
import clsx from 'clsx';

export interface TooltipProps {
  content: string;
  children: React.ReactElement;
  className?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number;
}

const positionClasses = {
  top: 'bottom-full mb-2 -translate-x-1/2 left-1/2',
  bottom: 'top-full mt-2 -translate-x-1/2 left-1/2',
  left: 'right-full mr-2 top-1/2 -translate-y-1/2',
  right: 'left-full ml-2 top-1/2 -translate-y-1/2',
};

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  className,
  position = 'top',
  delay = 200,
}) => {
  const [visible, setVisible] = useState(false);
  const [timer, setTimer] = useState<ReturnType<typeof setTimeout> | null>(null);
  const tooltipId = React.useId();

  const handleMouseEnter = () => {
    const newTimer = setTimeout(() => setVisible(true), delay);
    setTimer(newTimer);
  };

  const handleMouseLeave = () => {
    if (timer) clearTimeout(timer);
    setVisible(false);
  };

  return (
    <span
      className={clsx('relative inline-block', className)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleMouseEnter}
      onBlur={handleMouseLeave}
      aria-describedby={visible ? tooltipId : undefined}
    >
      {children}
      {visible && (
        <div
          id={tooltipId}
          role="tooltip"
          className={clsx(
            'absolute z-50 whitespace-nowrap bg-foreground text-background',
            'px-3 py-2 rounded-lg text-xs font-medium shadow-lg',
            'pointer-events-none animate-in fade-in zoom-in-95 duration-200',
            positionClasses[position],
          )}
        >
          {content}
          <div
            className={clsx(
              'absolute w-2 h-2 rotate-45 bg-foreground',
              position === 'top' && '-bottom-1 left-1/2 -translate-x-1/2',
              position === 'bottom' && '-top-1 left-1/2 -translate-x-1/2',
              position === 'left' && '-right-1 top-1/2 -translate-y-1/2',
              position === 'right' && '-left-1 top-1/2 -translate-y-1/2',
            )}
          />
        </div>
      )}
    </span>
  );
};

export default Tooltip;
