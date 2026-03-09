/**
 * Number input with increment/decrement controls.
 */

import React from 'react';
import clsx from 'clsx';
import { FiMinus, FiPlus } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';

export interface NumberInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  error?: string;
  min?: number;
  max?: number;
  step?: number;
  onValueChange?: (value: number) => void;
}

export const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
  ({ className, label, value, defaultValue = 0, min = 0, max = 100, step = 1, onChange, onValueChange, id, error, ...props }, ref) => {
    const { t } = useTranslation('common');
    const [internalValue, setInternalValue] = React.useState<number>(Number(defaultValue) || min);
    const generatedId = React.useId();
    const isControlled = value !== undefined;
    const currentValue = isControlled ? Number(value) : internalValue;

    const updateValue = (nextValue: number) => {
      const clampedValue = Math.min(Math.max(nextValue, min), max);
      if (!isControlled) {
        setInternalValue(clampedValue);
      }
      onValueChange?.(clampedValue);
    };

    const handleIncrement = () => {
      const newValue = Math.min(currentValue + step, max);
      updateValue(newValue);
      onValueChange?.(newValue);
    };

    const handleDecrement = () => {
      const newValue = Math.max(currentValue - step, min);
      updateValue(newValue);
      onValueChange?.(newValue);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = Number(e.target.value);
      if (!isNaN(newValue)) {
        updateValue(newValue);
        onChange?.(e);
      }
    };

    const controlId = id ?? generatedId;

    return (
      <div className="flex flex-col gap-2">
        {label && (
          <label htmlFor={controlId} className="text-sm font-semibold text-(--foreground)">
            {label}
          </label>
        )}
        <div className={clsx(
          'flex items-center gap-1 rounded-lg border bg-(--card) p-1',
          'border-(--border)',
          error && 'border-(--destructive)',
          className
        )}>
          <button
            type="button"
            onClick={handleDecrement}
            disabled={currentValue <= min || props.disabled}
            className={clsx(
              'p-2 rounded-md text-[1.1rem] transition-all duration-200',
              'bg-(--muted) text-(--foreground)',
              'hover:bg-(--primary) hover:text-(--primary-foreground) disabled:opacity-50 disabled:cursor-not-allowed'
            )}
            aria-label={t('a11y.decreaseValue')}
          >
            <FiMinus />
          </button>
          <input
            ref={ref}
            id={controlId}
            type="number"
            value={currentValue}
            onChange={handleInputChange}
            min={min}
            max={max}
            step={step}
            aria-invalid={!!error}
            aria-describedby={error ? `${controlId}-error` : undefined}
            className={clsx(
              'flex-1 py-2 px-3 outline-none text-center text-[1.1rem]',
              'bg-(--card) text-(--foreground) border-0',
              'focus:ring-1 focus:ring-(--ring) disabled:cursor-not-allowed disabled:opacity-60'
            )}
            {...props}
          />
          <button
            type="button"
            onClick={handleIncrement}
            disabled={currentValue >= max || props.disabled}
            className={clsx(
              'p-2 rounded-md text-[1.1rem] transition-all duration-200',
              'bg-(--muted) text-(--foreground)',
              'hover:bg-(--primary) hover:text-(--primary-foreground) disabled:opacity-50 disabled:cursor-not-allowed'
            )}
            aria-label={t('a11y.increaseValue')}
          >
            <FiPlus />
          </button>
        </div>
        {error ? (
          <p id={`${controlId}-error`} className="text-xs text-(--destructive)" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);

NumberInput.displayName = 'NumberInput';

export default NumberInput;
