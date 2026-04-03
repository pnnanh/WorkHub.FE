/**
 * Logout hook
 */

import { useNavigate } from 'react-router-dom';
import { useApiMutation, getApiErrorMessage } from '../../../core/hooks/useApi';
import { useAuth } from '../../../core/hooks/useAuth';
import type { ApiError } from '../../../core/types/api.types';
import { ROUTES } from '../../../shared/constants/routes';

export const useLogout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return useApiMutation<void, ApiError, void>({
    mutationFn: async () => {
      await logout();
      return undefined;
    },
    onSuccess: () => {
      navigate(ROUTES.LOGIN, { replace: true });
    },
    onError: (error) => {
      console.error('Logout failed', getApiErrorMessage(error));
    },
  });
};

export default useLogout;
