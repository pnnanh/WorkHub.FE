/**
 * Change password hook
 */

import { useApiMutation, getApiErrorMessage } from '../../../core/hooks/useApi';
import type { ChangePasswordFormValues } from '../types';
import { changePassword } from '../api';

export const useChangePassword = () => {
  return useApiMutation<void, Error, ChangePasswordFormValues>({
    mutationFn: async (values) => {
      const response = await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Change password failed');
      }
      return undefined;
    },
    onError: (error) => {
      console.error('Change password failed', getApiErrorMessage(error));
    },
  });
};

export default useChangePassword;
