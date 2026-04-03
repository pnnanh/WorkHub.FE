/**
 * Reset password hook
 */

import { useApiMutation, getApiErrorMessage } from '../../../core/hooks/useApi';
import type { ApiError } from '../../../core/types/api.types';
import type { ResetPasswordFormValues } from '../types';
import { resetPassword } from '../api';

export const useResetPassword = () => {
  return useApiMutation<void, ApiError, ResetPasswordFormValues>({
    mutationFn: async (values) => {
      const response = await resetPassword({
        email: values.email,
        token: values.token,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });
      if (!response.isSuccess) {
        throw response.error ?? {
          type: 'Error',
          title: 'Error',
          message: 'Reset failed',
          statusCode: 500,
        };
      }
      return undefined;
    },
    onError: (error) => {
      console.error('Reset password failed', getApiErrorMessage(error));
    },
  });
};

export default useResetPassword;
