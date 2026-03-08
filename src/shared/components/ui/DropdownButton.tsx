/**
 * Dropdown Button component
 */

import React, { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { MdKeyboardArrowDown } from 'react-icons/md';
import { useTranslation } from 'react-i18next';

export interface DropdownOption {
  label: string;
  value: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

export interface DropdownButtonProps {
  items?: string[];
  options?: DropdownOption[];
  defaultValue?: string;
  onSelect?: (value: string) => void;
  variant?: 'primary' | 'secondary' | 'outline';
  ariaLabel?: string;
  trigger?: React.ReactNode;
  align?: 'left' | 'right';
  placement?: 'top' | 'bottom';
}

export const DropdownButton: React.FC<DropdownButtonProps> = ({
  items,
  options,
  defaultValue,
  onSelect,
  variant = 'primary',
  ariaLabel,
  trigger,
  align = 'left',
  placement = 'bottom',
}) => {
  const { t } = useTranslation('common');

  const resolvedOptions = React.useMemo<DropdownOption[]>(() => {
    if (options && options.length > 0) return options;
    return (items ?? []).map((item) => ({ label: item, value: item }));
  }, [items, options]);

  const resolvedDefault = defaultValue ?? resolvedOptions[0]?.value ?? 'select';
  const [isOpen, setIsOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState(resolvedDefault);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleSelect = (value: string) => {
    setSelectedValue(value);
    setIsOpen(false);
    onSelect?.(value);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const selectedLabel = resolvedOptions.find((option) => option.value === selectedValue)?.label ?? selectedValue;

  const variantClasses = {
    primary: 'border-(--primary) bg-(--primary) text-(--primary-foreground) hover:opacity-90',
    secondary: 'border-(--secondary) bg-(--secondary) text-(--secondary-foreground) hover:opacity-90',
    outline: 'border-(--border) bg-(--card) text-(--foreground) hover:bg-(--muted)',
  };

  const menuPositionClasses = clsx(
    align === 'left' ? 'left-0' : 'right-0',
    placement === 'bottom' ? 'top-full mt-1' : 'bottom-full mb-2'
  );

  return (
    <div ref={containerRef} className="relative inline-block">
      {trigger ? (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={ariaLabel ?? t('a11y.toggleDropdown')}
          aria-expanded={isOpen}
          aria-haspopup="menu"
        >
          {trigger}
        </button>
      ) : (
        <div className={clsx(
          'flex items-center rounded-lg border transition-all duration-300',
          'overflow-hidden shadow-md hover:shadow-lg',
          variantClasses[variant]
        )}>
          <button
            className="flex-1 px-6 py-2 text-sm font-medium transition-all duration-300"
            type="button"
            aria-label={ariaLabel ?? selectedLabel}
          >
            {selectedLabel}
          </button>

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className={clsx(
              'px-4 py-2 transition-all duration-300 border-l',
              variant === 'primary' && 'border-l-(--primary-foreground)/30 bg-(--primary)/90 hover:bg-(--primary)',
              variant === 'secondary' && 'border-l-(--secondary-foreground)/30 bg-(--secondary)/90 hover:bg-(--secondary)',
              variant === 'outline' && 'border-l-(--border) hover:bg-(--muted)'
            )}
            aria-label={t('a11y.toggleDropdown')}
            aria-expanded={isOpen}
            aria-haspopup="menu"
          >
            <MdKeyboardArrowDown
              className={clsx(
                'text-xl transition-transform duration-300',
                isOpen && 'rotate-180'
              )}
            />
          </button>
        </div>
      )}

      {isOpen && (
        <ul
          className={clsx(
            'absolute min-w-48 border rounded-lg',
            menuPositionClasses,
            'bg-(--card) border-(--border)',
            'shadow-lg z-50 overflow-hidden',
            'animate-in fade-in-0 zoom-in-95 duration-200'
          )}
          role="menu"
        >
          {resolvedOptions.map((option, index) => (
            <li
              key={index}
              onClick={() => !option.disabled && handleSelect(option.value)}
              className={clsx(
                'px-4 py-2.5 cursor-pointer transition-all duration-200',
                'text-(--foreground) hover:bg-(--muted)',
                selectedValue === option.value && 'bg-(--primary)/10 font-semibold text-(--primary)',
                option.disabled && 'cursor-not-allowed opacity-50',
                option.className
              )}
              role="menuitem"
            >
              <span className="flex items-center gap-2.5 text-sm">
                {option.icon}
                <span>{option.label}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default DropdownButton;
