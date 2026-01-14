/**
 * Register page
 */

import React from 'react';
import { Navigate } from 'react-router-dom';
import { RegisterForm } from '../components';
import { useAuth } from '../../../core/hooks/useAuth';
import { ROUTES } from '../../../shared/constants/routes';

const RegisterPage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return <RegisterForm />;
};

export default RegisterPage;
