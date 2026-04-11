/**
 * Hook to search meetings
 */

import { unwrapApiResponse, useApiQuery } from '@/core/hooks/useApi';
import { meetingsApi } from '../api/meetings.api';
import { meetingKeys } from '../api/queryKeys';
import type { GetMeetingsParams, Meeting } from '../types/meeting.types';
import type { ApiError, PaginatedResponse } from '@/core/types/api.types';

export const useSearchMeetings = (params: { query: string } & GetMeetingsParams, enabled: boolean = true) => {
  return useApiQuery<PaginatedResponse<Meeting>, ApiError>({
    queryKey: meetingKeys.search(params),
    enabled: Boolean(params.query) && enabled,
    queryFn: async () => {
      const response = await meetingsApi.searchMeetings(params);
      return unwrapApiResponse(response, 'Failed to search meetings');
    },
  });
};

export default useSearchMeetings;
