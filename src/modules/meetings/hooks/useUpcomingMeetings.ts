/**
 * Hook to fetch upcoming meetings
 */

import { unwrapApiResponse, useApiQuery } from '@/core/hooks/useApi';
import { meetingsApi } from '../api/meetings.api';
import { meetingKeys } from '../api/queryKeys';
import type { ApiError } from '@/core/types/api.types';
import type { Meeting } from '../types/meeting.types';

export const useUpcomingMeetings = (limit: number = 5) => {
  return useApiQuery<Meeting[], ApiError>({
    queryKey: meetingKeys.upcoming(limit),
    queryFn: async () => {
      const response = await meetingsApi.getUpcomingMeetings(limit);
      return unwrapApiResponse(response, 'Failed to load upcoming meetings');
    },
  });
};

export default useUpcomingMeetings;
