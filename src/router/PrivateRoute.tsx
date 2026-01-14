/**
 * PrivateRoute
 * Protect routes that require authentication
 */

import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../core/hooks/useAuth';
import ROUTES from '../config/routes.config';

const PrivateRoute: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return null;

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default PrivateRoute;
