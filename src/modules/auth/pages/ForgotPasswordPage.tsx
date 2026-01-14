/**
 * Forgot password page
 */

import React from 'react';
import { Navigate } from 'react-router-dom';
import { ForgotPasswordForm } from '../components';
import { useAuth } from '../../../core/hooks/useAuth';
import { ROUTES } from '../../../shared/constants/routes';

const ForgotPasswordPage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return <ForgotPasswordForm />;
};

export default ForgotPasswordPage;
