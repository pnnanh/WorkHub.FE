/**
 * FormCheckbox - Form checkbox wrapper component
 * Provides integrated error handling and theme-based styling for checkbox inputs
 */

import React, { forwardRef } from 'react';
import clsx from 'clsx';
import Checkbox from '../ui/Checkbox';
import FormError from './FormError';

export interface FormCheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Label text displayed next to checkbox */
  label?: string;
  /** Error message to display below checkbox */
  error?: string;
  /** CSS classes for container div (defaults to spacing) */
  containerClassName?: string;
  /** CSS classes for error message */
  errorClassName?: string;
}

/**
 * FormCheckbox - Controlled checkbox with optional error message
 *
 * @example
 * const [checked, setChecked] = React.useState(false);
 * <FormCheckbox
 *   label="I agree to terms"
 *   checked={checked}
 *   onChange={(e) => setChecked(e.target.checked)}
 *   error={errors.agreeTerms?.message}
 * />
 */
const FormCheckbox = forwardRef<HTMLInputElement, FormCheckboxProps>(
  ({ label, error, className = '', containerClassName = 'space-y-1.5', errorClassName, ...props }, ref) => {
    return (
      <div className={containerClassName}>
        <Checkbox
          type="checkbox"
          ref={ref}
          label={label}
          className={clsx('text-(--foreground)', className)}
          {...props}
        />
        {error && <FormError message={error} className={errorClassName} />}
      </div>
    );
  }
);

FormCheckbox.displayName = 'FormCheckbox';

export default FormCheckbox;
