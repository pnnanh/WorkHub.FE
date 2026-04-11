/**
 * Modal component with smooth animations and theme colors
 */

import React, { useEffect, useId } from 'react';
import clsx from 'clsx';
import { HiOutlineXMark } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';
import { useFocusTrap } from '@/core/hooks/useAccessibility';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses: Record<NonNullable<ModalProps['size']>, string> = {
  sm: 'max-w-md',
  md: 'max-w-2xl',
  lg: 'max-w-4xl',
};

export const Modal: React.FC<ModalProps> = ({ open, onClose, title, children, footer, size = 'md' }) => {
  const { t } = useTranslation('common');
  const titleId = useId();
  const dialogRef = useFocusTrap(open);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={clsx(
        'fixed inset-0 z-50 flex items-center justify-center px-4 transition-all duration-300',
        open ? 'bg-foreground/40 backdrop-blur-sm' : 'bg-transparent pointer-events-none'
      )}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={clsx(
          'w-full rounded-xl bg-card shadow-2xl transition-all duration-300 transform',
          'animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-4',
          sizeClasses[size]
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-border px-6 py-4">
          <div>
            {title && (
              <h3 id={titleId} className="text-lg font-semibold text-foreground">
                {title}
              </h3>
            )}
          </div>
          <button
            onClick={onClose}
            className={clsx(
              'p-2 rounded-full hover:bg-muted transition-colors duration-200',
              'text-muted-foreground hover:text-foreground'
            )}
            aria-label={t('a11y.closeModal')}
          >
            <HiOutlineXMark className="text-lg" />
          </button>
        </div>
        <div className="px-6 py-4 text-foreground">
          {children}
        </div>
        {footer && (
          <div className="border-t border-border px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
