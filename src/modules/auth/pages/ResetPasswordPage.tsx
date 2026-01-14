/**
 * Reset password page
 */

import React from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { ResetPasswordForm } from '../components';
import { useAuth } from '../../../core/hooks/useAuth';
import { ROUTES } from '../../../shared/constants/routes';

const ResetPasswordPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();

  if (isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  const email = searchParams.get('email') || '';
  const token = searchParams.get('token') || '';

  return <ResetPasswordForm defaultEmail={email} defaultToken={token} />;
};

export default ResetPasswordPage;
