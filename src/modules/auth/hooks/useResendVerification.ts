import { ensureApiResponseSuccess, useApiMutation } from '../../../core/hooks/useApi';
import type { ApiError } from '../../../core/types/api.types';
import { resendVerification } from '../api';

export const useResendVerification = () => {
  return useApiMutation<void, ApiError, { email: string }>({
    mutationFn: async (payload) => {
      const response = await resendVerification(payload);
      ensureApiResponseSuccess(response, 'Failed to resend verification email');
    },
  });
};

export default useResendVerification;
