/**
 * Forgot password hook
 */

import { useApiMutation, getApiErrorMessage } from '../../../core/hooks/useApi';
import type { ForgotPasswordFormValues } from '../types';
import { forgotPassword } from '../api';

export const useForgotPassword = () => {
  return useApiMutation<void, Error, ForgotPasswordFormValues>({
    mutationFn: async (values) => {
      const response = await forgotPassword({ email: values.email });
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Request failed');
      }
      return undefined;
    },
    onError: (error) => {
      console.error('Forgot password failed', getApiErrorMessage(error));
    },
  });
};

export default useForgotPassword;
