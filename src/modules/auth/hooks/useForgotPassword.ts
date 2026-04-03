/**
 * Forgot password hook
 */

import { useApiMutation, getApiErrorMessage } from '../../../core/hooks/useApi';
import type { ApiError } from '../../../core/types/api.types';
import type { ForgotPasswordFormValues } from '../types';
import { forgotPassword } from '../api';

export const useForgotPassword = () => {
  return useApiMutation<void, ApiError, ForgotPasswordFormValues>({
    mutationFn: async (values) => {
      const response = await forgotPassword({ email: values.email });
      if (!response.isSuccess) {
        throw response.error ?? {
          type: 'Error',
          title: 'Error',
          message: 'Request failed',
          statusCode: 500,
        };
      }
      return undefined;
    },
    onError: (error) => {
      console.error('Forgot password failed', getApiErrorMessage(error));
    },
  });
};

export default useForgotPassword;
