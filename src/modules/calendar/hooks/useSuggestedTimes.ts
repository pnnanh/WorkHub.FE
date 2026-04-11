/**
 * Hook to fetch suggested meeting times
 */

import { unwrapApiResponse, useApiQuery } from '@/core/hooks/useApi';
import { calendarApi } from '../api/calendar.api';
import { calendarKeys } from '../api/queryKeys';
import type { ApiError } from '@/core/types/api.types';
import type { TimeSlot, SuggestTimesParams } from '../types/calendar.types';

export const useSuggestedTimes = (params: SuggestTimesParams, enabled: boolean = true) => {
  return useApiQuery<TimeSlot[], ApiError>({
    queryKey: calendarKeys.suggestedTimes(params),
    enabled: Boolean(params.attendeeIds?.length && params.startDate && params.endDate) && enabled,
    queryFn: async () => {
      const response = await calendarApi.suggestTimes(params);
      return unwrapApiResponse(response, 'Failed to load suggested times');
    },
  });
};

export default useSuggestedTimes;
