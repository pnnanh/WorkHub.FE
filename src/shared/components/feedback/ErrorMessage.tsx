/**
 * Inline error message component
 */

import React from 'react';
import Alert from '../ui/Alert';

export interface ErrorMessageProps {
  message?: string | null;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message }) => {
  if (!message) return null;
  return <Alert variant="error" description={message} />;
};

export default ErrorMessage;
