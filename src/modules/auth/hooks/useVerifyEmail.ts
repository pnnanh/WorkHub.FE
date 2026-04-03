/**
 * Verify email hook
 */

import { useApiMutation, getApiErrorMessage } from '../../../core/hooks/useApi';
import type { ApiError } from '../../../core/types/api.types';
import type { VerifyEmailFormValues } from '../types';
import { verifyEmail } from '../api';

export const useVerifyEmail = () => {
  return useApiMutation<void, ApiError, VerifyEmailFormValues>({
    mutationFn: async (values) => {
      const response = await verifyEmail({
        userId: values.userId,
        verificationToken: values.verificationToken,
      });
      if (!response.isSuccess) {
        throw response.error ?? {
          type: 'Error',
          title: 'Error',
          message: 'Verification failed',
          statusCode: 500,
        };
      }
      return undefined;
    },
    onError: (error) => {
      console.error('Verify email failed', getApiErrorMessage(error));
    },
  });
};

export default useVerifyEmail;
