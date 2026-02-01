/**
 * Hook to check calendar conflicts
 */

import { useApiQuery } from '@/core/hooks/useApi';
import { calendarApi } from '../api/calendar.api';

export const useCalendarConflicts = (
  params: { startTime: string; endTime: string },
  enabled: boolean = true
) => {
  return useApiQuery<boolean, Error>({
    queryKey: ['calendar', 'conflicts', params],
    enabled: Boolean(params.startTime && params.endTime) && enabled,
    queryFn: async () => {
      const response = await calendarApi.checkConflicts(params);
      if (!response.isSuccess || response.value === undefined || response.value === null) {
        throw new Error(response.error?.message || 'Failed to check conflicts');
      }
      return response.value;
    },
  });
};

export default useCalendarConflicts;
