/**
 * Change password hook
 */

import { useApiMutation, getApiErrorMessage } from '../../../core/hooks/useApi';
import type { ApiError } from '../../../core/types/api.types';
import type { ChangePasswordFormValues } from '../types';
import { changePassword } from '../api';

export const useChangePassword = () => {
  return useApiMutation<void, ApiError, ChangePasswordFormValues>({
    mutationFn: async (values) => {
      const response = await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });
      if (!response.isSuccess) {
        throw response.error ?? {
          type: 'Error',
          title: 'Error',
          message: 'Change password failed',
          statusCode: 500,
        };
      }
      return undefined;
    },
    onError: (error) => {
      console.error('Change password failed', getApiErrorMessage(error));
    },
  });
};

export default useChangePassword;
