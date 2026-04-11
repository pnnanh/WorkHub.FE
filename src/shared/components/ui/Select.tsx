/**
 * Select component supporting both:
 * - legacy API: children + onChange(event)
 * - new API: options + onValueChange(value)
 */

import React from 'react';
import clsx from 'clsx';
import { IoIosArrowDown } from 'react-icons/io';
import { IoCheckmark } from 'react-icons/io5';
import { useTranslation } from 'react-i18next';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export type SelectValue = string | number | Array<string | number>;

export type SelectProps = Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> & {
  options?: SelectOption[];
  placeholder?: string;
  searchable?: boolean;
  value?: SelectValue;
  defaultValue?: SelectValue;
  multiple?: boolean;
  onValueChange?: (value: SelectValue) => void;
  noResultsText?: string;
  className?: string;
};

const normalizeToStringArray = (value: SelectValue | undefined, multiple: boolean): string[] => {
  if (value === undefined || value === null) return [];
  if (multiple) {
    return Array.isArray(value) ? value.map((item) => String(item)) : [String(value)];
  }
  return [String(Array.isArray(value) ? value[0] ?? '' : value)];
};

const parseChildrenToOptions = (children: React.ReactNode): SelectOption[] => {
  const result: SelectOption[] = [];

  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    if (typeof child.type === 'string' && child.type.toLowerCase() === 'option') {
      const optionChild = child as React.ReactElement<{
        value?: string | number;
        disabled?: boolean;
        children?: React.ReactNode;
      }>;
      const value = optionChild.props.value ?? optionChild.props.children;
      result.push({
        value: String(value ?? ''),
        label: String(optionChild.props.children ?? value ?? ''),
        disabled: !!optionChild.props.disabled,
      });
    }
  });

  return result;
};

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      children,
      options,
      placeholder = 'Select...',
      searchable = true,
      disabled,
      value,
      defaultValue,
      multiple = false,
      onValueChange,
      onChange,
      noResultsText = 'No options found',
      name,
      required,
      id,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      ...props
    },
    ref
  ) => {
    const { t } = useTranslation('common');
    const rootRef = React.useRef<HTMLDivElement>(null);
    const [isOpen, setIsOpen] = React.useState(false);
    const [searchValue, setSearchValue] = React.useState('');
    const [internalValue, setInternalValue] = React.useState<SelectValue>(
      defaultValue ?? (multiple ? [] : '')
    );

    const isControlled = value !== undefined;
    const currentValue = isControlled ? value : internalValue;
    const selectedValues = normalizeToStringArray(currentValue, multiple);

    const optionsList = React.useMemo(() => {
      if (options && options.length > 0) return options;
      return parseChildrenToOptions(children);
    }, [options, children]);

    const filteredOptions = optionsList.filter((option) =>
      option.label.toLowerCase().includes(searchValue.toLowerCase())
    );

    React.useEffect(() => {
      const handleOutside = (event: MouseEvent) => {
        if (!rootRef.current) return;
        if (!rootRef.current.contains(event.target as Node)) {
          setIsOpen(false);
          setSearchValue('');
        }
      };

      document.addEventListener('mousedown', handleOutside);
      return () => document.removeEventListener('mousedown', handleOutside);
    }, []);

    const emitChange = (next: SelectValue) => {
      if (!isControlled) {
        setInternalValue(next);
      }

      onValueChange?.(next);

      if (onChange) {
        const nextValues = normalizeToStringArray(next, multiple);
        const syntheticEvent = {
          target: {
            value: multiple ? nextValues : nextValues[0] ?? '',
            selectedOptions: nextValues.map((item) => ({ value: item })),
            name,
          },
          currentTarget: {
            value: multiple ? nextValues : nextValues[0] ?? '',
            selectedOptions: nextValues.map((item) => ({ value: item })),
            name,
          },
        } as unknown as React.ChangeEvent<HTMLSelectElement>;

        onChange(syntheticEvent);
      }
    };

    const toggleOption = (option: SelectOption) => {
      if (option.disabled) return;

      if (multiple) {
        const exists = selectedValues.includes(option.value);
        const next = exists
          ? selectedValues.filter((item) => item !== option.value)
          : [...selectedValues, option.value];
        emitChange(next);
      } else {
        emitChange(option.value);
        setIsOpen(false);
      }
    };

    const selectedLabels = optionsList
      .filter((option) => selectedValues.includes(option.value))
      .map((option) => option.label);

    const displayText = selectedLabels.length
      ? multiple
        ? selectedLabels.join(', ')
        : selectedLabels[0]
      : placeholder;

    return (
      <div ref={rootRef} className={clsx('relative w-full', className)}>
        <button
          type="button"
          disabled={disabled}
          onClick={() => !disabled && setIsOpen((prev) => !prev)}
          className={clsx(
            'flex min-h-10 w-full items-center justify-between gap-2 rounded-md border bg-(--background) px-3 py-2 text-left transition-all duration-200',
            'border-(--input) text-(--foreground) hover:border-(--ring)',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-(--ring)/30',
            disabled && 'cursor-not-allowed opacity-60'
          )}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
        >
          <span className={clsx('truncate text-sm', selectedLabels.length === 0 && 'text-(--muted-foreground)')}>
            {displayText}
          </span>
          <IoIosArrowDown className={clsx('text-lg text-(--muted-foreground) transition-transform duration-200', isOpen && 'rotate-180')} />
        </button>

        {isOpen ? (
          <div className="absolute left-0 z-50 mt-1 w-full overflow-hidden rounded-md border border-(--border) bg-(--card) shadow-lg">
            {searchable ? (
              <input
                autoFocus
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder={t('searchUi.placeholder')}
                className="w-full border-b border-(--border) bg-(--card) px-3 py-2 text-sm text-(--foreground) outline-none"
              />
            ) : null}

            <ul role="listbox" aria-multiselectable={multiple} className="max-h-64 overflow-auto py-1">
              {filteredOptions.length === 0 ? (
                <li className="px-3 py-2 text-sm text-(--muted-foreground)">{noResultsText}</li>
              ) : (
                filteredOptions.map((option) => {
                  const selected = selectedValues.includes(option.value);

                  return (
                    <li key={option.value}>
                      <button
                        type="button"
                        disabled={option.disabled}
                        onClick={() => toggleOption(option)}
                        className={clsx(
                          'flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors duration-150',
                          'text-(--foreground) hover:bg-(--muted)',
                          selected && 'bg-(--muted) text-(--primary)',
                          option.disabled && 'cursor-not-allowed opacity-50'
                        )}
                      >
                        <span className="truncate">{option.label}</span>
                        <IoCheckmark className={clsx('text-base', selected ? 'opacity-100' : 'opacity-0')} />
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        ) : null}

        <select
          ref={ref}
          id={id}
          name={name}
          required={required}
          disabled={disabled}
          multiple={multiple}
          value={multiple ? selectedValues : selectedValues[0] ?? ''}
          onChange={(event) => {
            if (multiple) {
              const selected = Array.from(event.target.selectedOptions).map((option) => option.value);
              emitChange(selected);
            } else {
              emitChange(event.target.value);
            }
          }}
          className="sr-only"
          {...props}
        >
          {!multiple && <option value="">{placeholder}</option>}
          {optionsList.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    );
  }
);

Select.displayName = 'Select';

export default Select;
