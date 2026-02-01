/**
 * Hook to fetch suggested meeting times
 */

import { useApiQuery } from '@/core/hooks/useApi';
import { calendarApi } from '../api/calendar.api';
import type { TimeSlot, SuggestTimesParams } from '../types/calendar.types';

export const useSuggestedTimes = (params: SuggestTimesParams, enabled: boolean = true) => {
  return useApiQuery<TimeSlot[], Error>({
    queryKey: ['calendar', 'suggest-times', params],
    enabled: Boolean(params.attendeeIds?.length && params.startDate && params.endDate) && enabled,
    queryFn: async () => {
      const response = await calendarApi.suggestTimes(params);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load suggested times');
      }
      return response.value;
    },
  });
};

export default useSuggestedTimes;
