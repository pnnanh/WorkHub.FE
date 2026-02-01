/**
 * Hook to search meetings
 */

import { useApiQuery } from '@/core/hooks/useApi';
import { meetingsApi } from '../api/meetings.api';
import type { GetMeetingsParams, Meeting } from '../types/meeting.types';
import type { PaginatedResponse } from '@/core/types/api.types';

export const useSearchMeetings = (params: { query: string } & GetMeetingsParams, enabled: boolean = true) => {
  return useApiQuery<PaginatedResponse<Meeting>, Error>({
    queryKey: ['meetings', 'search', params],
    enabled: Boolean(params.query) && enabled,
    queryFn: async () => {
      const response = await meetingsApi.searchMeetings(params);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to search meetings');
      }
      return response.value;
    },
  });
};

export default useSearchMeetings;
