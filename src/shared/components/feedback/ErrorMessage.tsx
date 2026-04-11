/**
 * Inline error message component
 */

import React from 'react';
import { getDisplayErrorMessage } from '@/core/utils/error.utils';
import Alert from '../ui/Alert';

export interface ErrorMessageProps {
  error?: unknown;
  message?: string | null;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ error, message }) => {
  if (!error && !message) return null;

  return <Alert variant="error" description={getDisplayErrorMessage(error, message ?? undefined)} />;
};

export default ErrorMessage;
