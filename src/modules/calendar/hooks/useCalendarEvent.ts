import { useApiQuery } from '@/core/hooks/useApi';
import { calendarApi } from '../api/calendar.api';
import { calendarKeys } from '../api/queryKeys';

export const useCalendarEvent = (id: string) => {
  return useApiQuery({
    queryKey: calendarKeys.event(id),
    queryFn: () => calendarApi.getEvent(id),
    enabled: !!id,
  });
};
