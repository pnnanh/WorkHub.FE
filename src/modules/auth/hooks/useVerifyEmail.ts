/**
 * Verify email hook
 */

import { useApiMutation, getApiErrorMessage } from '../../../core/hooks/useApi';
import type { VerifyEmailFormValues } from '../types';
import { verifyEmail } from '../api';

export const useVerifyEmail = () => {
  return useApiMutation<void, Error, VerifyEmailFormValues>({
    mutationFn: async (values) => {
      const response = await verifyEmail({ email: values.email, token: values.token });
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Verification failed');
      }
      return undefined;
    },
    onError: (error) => {
      console.error('Verify email failed', getApiErrorMessage(error));
    },
  });
};

export default useVerifyEmail;
