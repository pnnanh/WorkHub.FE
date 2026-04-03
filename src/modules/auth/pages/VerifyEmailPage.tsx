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
  const userId = searchParams.get('userId') || '';
  const verificationToken = searchParams.get('token') || searchParams.get('verificationToken') || '';

  return <VerifyEmailForm defaultEmail={emailFromState || searchParams.get('email') || ''} defaultUserId={userId} defaultVerificationToken={verificationToken} />;
};

export default VerifyEmailPage;

