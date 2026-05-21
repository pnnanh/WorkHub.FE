/**
 * Register hook
 */

import { useNavigate } from 'react-router-dom';
import { useApiMutation, getApiErrorMessage } from '../../../core/hooks/useApi';
import { useAuth } from '../../../core/hooks/useAuth';
import type { ApiError } from '../../../core/types/api.types';
import { ROUTES } from '../../../shared/constants/routes';
import type { RegisterFormValues } from '../types';

export const useRegister = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  return useApiMutation<{ userId: string }, ApiError, RegisterFormValues>({
    mutationFn: async (values) => {
      // Strip confirmPassword (backend may not need it) and normalise empty phone
      const { confirmPassword, phoneNumber, ...rest } = values;
      const payload = {
        ...rest,
        confirmPassword,
        ...(phoneNumber ? { phoneNumber } : {}),
      };
      const response = await register(payload);
      if (!response.isSuccess || !response.value) {
        throw response.error ?? {
          type: 'Error',
          title: 'Error',
          message: 'Registration failed',
          statusCode: 500,
        };
      }
      return response.value;
    },
    onSuccess: (_, variables) => {
      navigate(ROUTES.VERIFY_EMAIL, {
        replace: true,
        state: { email: variables.email },
      });
    },
    onError: (error) => {
      console.error('Registration failed', getApiErrorMessage(error));
    },
  });
};

export default useRegister;
