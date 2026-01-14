/**
 * Login hook using auth context + react-query mutation
 */

import { useLocation, useNavigate } from 'react-router-dom';
import { useApiMutation, getApiErrorMessage } from '../../../core/hooks/useApi';
import { useAuth } from '../../../core/hooks/useAuth';
import { ROUTES } from '../../../shared/constants/routes';
import type { LoginFormValues, LoginResponse } from '../types';

export const useLogin = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return useApiMutation<LoginResponse, Error, LoginFormValues>({
    mutationFn: async (values) => {
      const response = await login(values);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Login failed');
      }
      return response.value;
    },
    onSuccess: () => {
      const redirectPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
      navigate(redirectPath || ROUTES.DASHBOARD, { replace: true });
    },
    onError: (error) => {
      console.error('Login failed', getApiErrorMessage(error));
    },
  });
};

export default useLogin;
