/**
 * FormError component
 */

import React from 'react';

export interface FormErrorProps {
  message?: string;
}

const FormError: React.FC<FormErrorProps> = ({ message }) => {
  if (!message) return null;
  return <p className="text-xs text-red-600">{message}</p>;
};

export default FormError;
