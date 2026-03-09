/**
 * Login page
 */

import React from 'react';
import { Navigate } from 'react-router-dom';
import { LoginForm } from '../components';
import { useAuth } from '../../../core/hooks/useAuth';
import { ROUTES } from '../../../shared/constants/routes';

const LoginPage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return <LoginForm />;
};

export default LoginPage;

