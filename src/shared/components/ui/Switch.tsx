/**
 * Switch component with controlled/uncontrolled support.
 */

import React from 'react';
import clsx from 'clsx';

export interface SwitchProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: string;
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  defaultChecked = false,
  onCheckedChange,
  className,
  label,
  disabled,
  ...props
}) => {
  const [internalChecked, setInternalChecked] = React.useState(defaultChecked);
  const isControlled = checked !== undefined;
  const isChecked = isControlled ? !!checked : internalChecked;

  const handleToggle = () => {
    if (disabled) return;
    const next = !isChecked;
    if (!isControlled) {
      setInternalChecked(next);
    }
    onCheckedChange?.(next);
  };

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={isChecked}
        disabled={disabled}
        onClick={handleToggle}
        className={clsx(
          'relative inline-flex h-8 w-14 items-center rounded-full border transition-all duration-300',
          'border-(--border) focus:outline-none focus-visible:ring-2 focus-visible:ring-(--ring)/30 focus-visible:ring-offset-2',
          isChecked ? 'bg-(--primary)' : 'bg-(--muted)',
          disabled && 'cursor-not-allowed opacity-60',
          className
        )}
        {...props}
      >
        <span
          className={clsx(
            'inline-block h-6 w-6 transform rounded-full bg-(--card) shadow transition-all duration-300',
            isChecked ? 'translate-x-7' : 'translate-x-1'
          )}
        />
      </button>

      {label ? <span className="text-sm font-medium text-(--foreground)">{label}</span> : null}
    </div>
  );
};

export default Switch;
