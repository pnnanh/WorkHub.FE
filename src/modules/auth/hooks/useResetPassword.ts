/**
 * Reset password hook
 */

import { useApiMutation, getApiErrorMessage } from '../../../core/hooks/useApi';
import type { ResetPasswordFormValues } from '../types';
import { resetPassword } from '../api';

export const useResetPassword = () => {
  return useApiMutation<void, Error, ResetPasswordFormValues>({
    mutationFn: async (values) => {
      const response = await resetPassword({
        email: values.email,
        token: values.token,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Reset failed');
      }
      return undefined;
    },
    onError: (error) => {
      console.error('Reset password failed', getApiErrorMessage(error));
    },
  });
};

export default useResetPassword;
