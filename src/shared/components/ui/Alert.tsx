/**
 * Alert component with smooth animations and theme-aware styling
 */

import React from 'react';
import clsx from 'clsx';
import { IoCheckmarkDoneCircleOutline, IoWarningOutline } from 'react-icons/io5';
import { MdErrorOutline, MdOutlineInfo } from 'react-icons/md';
import { HiOutlineXMark } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  title?: string;
  description?: string;
  onClose?: () => void;
  isCloseable?: boolean;
}

const alertConfig: Record<AlertVariant, { bg: string; borderColor: string; textColor: string; icon: React.ReactNode }> = {
  info: {
    bg: 'bg-card',
    borderColor: 'border-primary/30',
    textColor: 'text-foreground',
    icon: <MdOutlineInfo className="text-xl" />
  },
  success: {
    bg: 'bg-card',
    borderColor: 'border-secondary/40',
    textColor: 'text-foreground',
    icon: <IoCheckmarkDoneCircleOutline className="text-xl" />
  },
  warning: {
    bg: 'bg-card',
    borderColor: 'border-ring/40',
    textColor: 'text-foreground',
    icon: <IoWarningOutline className="text-xl" />
  },
  error: {
    bg: 'bg-card',
    borderColor: 'border-destructive/40',
    textColor: 'text-foreground',
    icon: <MdErrorOutline className="text-xl" />
  },
};

export const Alert: React.FC<AlertProps> = ({
  variant = 'info',
  title,
  description,
  onClose,
  isCloseable = true,
  className,
  children,
  ...props
}) => {
  const { t } = useTranslation('common');
  const config = alertConfig[variant];

  return (
    <div
      className={clsx(
        'rounded-lg border px-4 py-3 my-2 text-sm animate-in fade-in-0 slide-in-from-top-2 duration-300',
        config.borderColor,
        config.bg,
        config.textColor,
        className
      )}
      role="alert"
      {...props}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="shrink-0 mt-0.5">
            {config.icon}
          </div>
          <div className="flex-1">
            {title && <div className="font-semibold">{title}</div>}
            {description && <div className="mt-1 text-sm opacity-90">{description}</div>}
            {children}
          </div>
        </div>
        {isCloseable && (
          <button
            type="button"
            onClick={onClose}
            className={clsx(
              'shrink-0 p-1 rounded-full',
              'hover:bg-muted',
              'transition-all duration-200',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
              'focus-visible:ring-current'
            )}
            aria-label={t('a11y.closeAlert')}
          >
            <HiOutlineXMark className="text-lg" />
          </button>
        )}
      </div>
    </div>
  );
};

export default Alert;
