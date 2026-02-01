/**
 * Hook to fetch upcoming meetings
 */

import { useApiQuery } from '@/core/hooks/useApi';
import { meetingsApi } from '../api/meetings.api';
import type { Meeting } from '../types/meeting.types';

export const useUpcomingMeetings = (limit: number = 5) => {
  return useApiQuery<Meeting[], Error>({
    queryKey: ['meetings', 'upcoming', limit],
    queryFn: async () => {
      const response = await meetingsApi.getUpcomingMeetings(limit);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load upcoming meetings');
      }
      return response.value;
    },
  });
};

export default useUpcomingMeetings;
