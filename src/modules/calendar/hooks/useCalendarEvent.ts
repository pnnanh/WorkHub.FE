import { useApiQuery } from '@/core/hooks/useApi';
import { calendarApi } from '../api/calendar.api';

export const useCalendarEvent = (id: string) => {
  return useApiQuery({
    queryKey: ['calendar', 'events', id],
    queryFn: () => calendarApi.getEvent(id),
    enabled: !!id,
  });
};
