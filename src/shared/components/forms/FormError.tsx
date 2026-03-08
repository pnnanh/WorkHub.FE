/**
 * FormError component - Displays form field error messages with theme styling
 * Uses destructive color token from theme for consistent error indication
 */

import React from 'react';
import clsx from 'clsx';

export interface FormErrorProps {
  /** Error message to display */
  message?: string;
  /** Additional CSS classes */
  className?: string;
}

/**
 * FormError - Renders error message with theme-based destructive color
 * @param message - Error message text (if empty/undefined, returns null)
 * @param className - Additional CSS classes to apply
 * @returns Error message element or null
 *
 * @example
 * <FormError message={fieldState.error?.message} />
 */
const FormError: React.FC<FormErrorProps> = ({ message, className = '' }) => {
  if (!message) return null;
  return (
    <p
      className={clsx(
        'text-xs font-medium',
        'text-(--destructive)',
        'mt-1',
        className
      )}
      role="alert"
    >
      {message}
    </p>
  );
};

FormError.displayName = 'FormError';

export default FormError;
