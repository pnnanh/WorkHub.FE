import React from 'react';
import clsx from 'clsx';
import { Checkbox } from './Checkbox';

export interface CheckboxGroupOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface CheckboxGroupProps {
  options: CheckboxGroupOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  className?: string;
  label?: string;
}

export const CheckboxGroup: React.FC<CheckboxGroupProps> = ({
  options,
  value,
  defaultValue = [],
  onChange,
  className,
  label,
}) => {
  const [internal, setInternal] = React.useState<string[]>(defaultValue);
  const isControlled = value !== undefined;
  const selected = isControlled ? value : internal;

  const toggle = (optionValue: string) => {
    const next = selected.includes(optionValue)
      ? selected.filter((item) => item !== optionValue)
      : [...selected, optionValue];

    if (!isControlled) {
      setInternal(next);
    }
    onChange?.(next);
  };

  return (
    <div className={clsx('space-y-2', className)}>
      {label ? <p className="text-sm font-medium text-(--foreground)">{label}</p> : null}
      {options.map((option) => (
        <Checkbox
          key={option.value}
          checked={selected.includes(option.value)}
          onChange={() => toggle(option.value)}
          label={option.label}
          disabled={option.disabled}
        />
      ))}
    </div>
  );
};

export default CheckboxGroup;
