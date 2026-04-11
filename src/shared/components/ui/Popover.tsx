/**
 * Popover component with smooth animations and theme colors
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import clsx from 'clsx';

export interface PopoverProps {
  trigger: React.ReactNode;
  content: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: 'left' | 'right';
  className?: string;
}

export const Popover: React.FC<PopoverProps> = ({ trigger, content, open, onOpenChange, align = 'left', className }) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const isControlled = typeof open === 'boolean';
  const isOpen = isControlled ? open : internalOpen;

  const close = useCallback(() => {
    if (isControlled) {
      onOpenChange?.(false);
    } else {
      setInternalOpen(false);
    }
  }, [isControlled, onOpenChange]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        close();
      }
    };
    if (isOpen) document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [isOpen, close]);

  const toggle = () => {
    if (isControlled) {
      onOpenChange?.(!isOpen);
    } else {
      setInternalOpen((prev) => !prev);
    }
  };

  return (
    <div className={clsx('relative inline-block', className)} ref={ref}>
      <div
        onClick={toggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
          if (e.key === 'Escape') close();
        }}
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-haspopup="true"
        className="inline-flex cursor-pointer"
      >
        {trigger}
      </div>
      {isOpen && (
        <div
          className={clsx(
            'absolute z-50 mt-2 w-64 rounded-lg border border-border bg-card shadow-lg',
            'animate-in fade-in-0 zoom-in-95 slide-in-from-top-2 duration-200',
            align === 'right' ? 'right-0' : 'left-0'
          )}
        >
          <div className="p-4 text-sm text-foreground">
            {content}
          </div>
        </div>
      )}
    </div>
  );
};

export default Popover;
