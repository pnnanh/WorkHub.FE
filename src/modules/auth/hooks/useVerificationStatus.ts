import { unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import type { ApiError } from '../../../core/types/api.types';
import { getVerificationStatus } from '../api';

const verificationStatusKeys = {
  all: () => ['auth', 'verification-status'] as const,
};

export const useVerificationStatus = () => {
  return useApiQuery<{ isVerified: boolean }, ApiError>({
    queryKey: verificationStatusKeys.all(),
    queryFn: async () => {
      const response = await getVerificationStatus();
      return unwrapApiResponse(response, 'Failed to load verification status');
    },
  });
};

export default useVerificationStatus;
