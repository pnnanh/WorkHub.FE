import React from 'react';
import { Select, SelectOption } from './Select';

export interface MultiSelectProps {
  options: SelectOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  placeholder?: string;
  searchable?: boolean;
  disabled?: boolean;
  className?: string;
}

export const MultiSelect: React.FC<MultiSelectProps> = ({
  options,
  value,
  defaultValue,
  onChange,
  placeholder = 'Select options...',
  searchable = true,
  disabled,
  className,
}) => {
  return (
    <Select
      options={options}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) =>
        onChange?.((Array.isArray(next) ? next.map((item) => String(item)) : []))
      }
      placeholder={placeholder}
      searchable={searchable}
      disabled={disabled}
      multiple
      className={className}
    />
  );
};

export default MultiSelect;
