import { unwrapApiResponse, useApiQuery } from '@/core/hooks/useApi';
import { meetingsApi } from '../api/meetings.api';
import { meetingKeys } from '../api/queryKeys';
import type { GetMeetingsParams } from '../types/meeting.types';
import type { ApiError, PaginatedResponse } from '@/core/types/api.types';
import type { Meeting } from '../types/meeting.types';

export const useMeetings = (params?: GetMeetingsParams) => {
  return useApiQuery<PaginatedResponse<Meeting>, ApiError>({
    queryKey: meetingKeys.list(params),
    queryFn: async () => {
      const response = await meetingsApi.listMeetings(params);
      return unwrapApiResponse(response, 'Failed to load meetings');
    },
  });
};
