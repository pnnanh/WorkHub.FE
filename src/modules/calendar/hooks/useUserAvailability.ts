/**
 * Hook to fetch user availability
 */

import { unwrapApiResponse, useApiQuery } from '@/core/hooks/useApi';
import { calendarApi } from '../api/calendar.api';
import { calendarKeys } from '../api/queryKeys';
import type { ApiError } from '@/core/types/api.types';
import type { TimeSlot } from '../types/calendar.types';

export const useUserAvailability = (
  params: { userId: string; startDate: string; endDate: string },
  enabled: boolean = true
) => {
  return useApiQuery<TimeSlot[], ApiError>({
    queryKey: calendarKeys.availability(params),
    enabled: Boolean(params.userId && params.startDate && params.endDate) && enabled,
    queryFn: async () => {
      const response = await calendarApi.getUserAvailability(params);
      return unwrapApiResponse(response, 'Failed to load availability');
    },
  });
};

export default useUserAvailability;
