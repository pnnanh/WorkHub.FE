/**
 * Hook to check calendar conflicts
 */

import { unwrapApiResponse, useApiQuery } from '@/core/hooks/useApi';
import { calendarApi } from '../api/calendar.api';
import { calendarKeys } from '../api/queryKeys';
import type { ApiError } from '@/core/types/api.types';

export const useCalendarConflicts = (
  params: { startTime: string; endTime: string },
  enabled: boolean = true
) => {
  return useApiQuery<boolean, ApiError>({
    queryKey: calendarKeys.conflicts(params),
    enabled: Boolean(params.startTime && params.endTime) && enabled,
    queryFn: async () => {
      const response = await calendarApi.checkConflicts(params);
      return unwrapApiResponse(response, 'Failed to check conflicts');
    },
  });
};

export default useCalendarConflicts;
