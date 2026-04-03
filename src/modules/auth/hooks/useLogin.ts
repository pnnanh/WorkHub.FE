/**
 * Login hook using auth context + react-query mutation
 */

import { useLocation, useNavigate } from 'react-router-dom';
import { useApiMutation, getApiErrorMessage } from '../../../core/hooks/useApi';
import { useAuth } from '../../../core/hooks/useAuth';
import type { ApiError } from '../../../core/types/api.types';
import { ROUTES } from '../../../shared/constants/routes';
import type { LoginFormValues, LoginResponse } from '../types';

export const useLogin = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return useApiMutation<LoginResponse, ApiError, LoginFormValues>({
    mutationFn: async (values) => {
      console.log('%c→ Login Request Starting', 'color: #8b5cf6; font-weight: bold', values);
      
      // Extract only the fields expected by the backend API
      const { email, password } = values;
      const loginPayload = { email, password };
      
      console.log('%c→ Calling login API', 'color: #8b5cf6; font-weight: bold', loginPayload);
      
      const response = await login(loginPayload);
      
      console.log('%c← Login API Response (Full)', 'color: #8b5cf6; font-weight: bold', {
        response,
        isSuccess: response?.isSuccess,
        hasValue: !!response?.value,
        value: response?.value,
        error: response?.error,
      });
      
      if (!response.isSuccess || !response.value) {
        console.error('%c✖ Login Check Failed', 'color: #ef4444; font-weight: bold', {
          isSuccess: response?.isSuccess,
          hasValue: !!response?.value,
          errorMessage: response?.error?.message,
        });
        throw response.error ?? {
          type: 'Error',
          title: 'Error',
          message: 'Login failed',
          statusCode: 500,
        };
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
