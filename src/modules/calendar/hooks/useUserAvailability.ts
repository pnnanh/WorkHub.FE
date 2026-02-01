/**
 * Hook to fetch user availability
 */

import { useApiQuery } from '@/core/hooks/useApi';
import { calendarApi } from '../api/calendar.api';
import type { TimeSlot } from '../types/calendar.types';

export const useUserAvailability = (
  params: { userId: string; date: string },
  enabled: boolean = true
) => {
  return useApiQuery<TimeSlot[], Error>({
    queryKey: ['calendar', 'availability', params],
    enabled: Boolean(params.userId && params.date) && enabled,
    queryFn: async () => {
      const response = await calendarApi.getUserAvailability(params);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load availability');
      }
      return response.value;
    },
  });
};

export default useUserAvailability;
