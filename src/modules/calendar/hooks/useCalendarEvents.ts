import { useApiQuery } from '@/core/hooks/useApi';
import { calendarApi } from '../api/calendar.api';
import type { GetCalendarParams } from '../types/calendar.types';

export const useCalendarEvents = (params: GetCalendarParams) => {
  return useApiQuery({
    queryKey: ['calendar', 'events', params],
    queryFn: () => calendarApi.getCalendar(params),
    enabled: !!params.startDate && !!params.endDate,
  });
};
