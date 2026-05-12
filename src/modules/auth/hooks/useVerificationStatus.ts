import { unwrapApiResponse, useApiQuery } from '../../../core/hooks/useApi';
import type { ApiError } from '../../../core/types/api.types';
import { getVerificationStatus } from '../api';

const verificationStatusKeys = {
  all: () => ['auth', 'verification-status'] as const,
};

export const useVerificationStatus = (email: string | undefined) => {
  return useApiQuery<{ isVerified: boolean }, ApiError>({
    queryKey: [...verificationStatusKeys.all(), email],
    enabled: Boolean(email),
    queryFn: async () => {
      const response = await getVerificationStatus(email!);
      return unwrapApiResponse(response, 'Failed to load verification status');
    },
  });
};

export default useVerificationStatus;
