/**
 * Verify email page
 */

import React from 'react';
import { Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { VerifyEmailForm } from '../components';
import { useAuth } from '../../../core/hooks/useAuth';
import { ROUTES } from '../../../shared/constants/routes';

const VerifyEmailPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  if (isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  const emailFromState = (location.state as { email?: string } | null)?.email;
  const email = emailFromState || searchParams.get('email') || '';

  return <VerifyEmailForm defaultEmail={email} />;
};

export default VerifyEmailPage;

