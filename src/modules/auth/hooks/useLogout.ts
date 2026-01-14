/**
 * Logout hook
 */

import { useNavigate } from 'react-router-dom';
import { useApiMutation, getApiErrorMessage } from '../../../core/hooks/useApi';
import { useAuth } from '../../../core/hooks/useAuth';
import { ROUTES } from '../../../shared/constants/routes';

export const useLogout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return useApiMutation<void, Error, void>({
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
