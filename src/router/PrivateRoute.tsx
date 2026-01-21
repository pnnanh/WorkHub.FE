/**
 * PrivateRoute
 * Protect routes that require authentication
 */

import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../core/hooks/useAuth';
import ROUTES from '../config/routes.config';
import { UserRole } from '../core/types/auth.types';

interface PrivateRouteProps {
  requiredRoles?: UserRole[];
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ requiredRoles }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) return null;

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  if (requiredRoles && user) {
    const hasRole = user.roles.some((role) => requiredRoles.includes(role));
    if (!hasRole) {
      return <Navigate to={ROUTES.FORBIDDEN} replace />;
    }
  }

  return <Outlet />;
};

export default PrivateRoute;
