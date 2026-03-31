import { useApiQuery } from '@/core/hooks/useApi';
import { calendarApi } from '../api/calendar.api';
import type { EventAttendee } from '../types/calendar.types';

export const useEventAttendees = (eventId?: string) => {
  return useApiQuery<EventAttendee[], Error>({
    queryKey: ['calendar', 'event', eventId, 'attendees'],
    enabled: Boolean(eventId),
    queryFn: async () => {
      if (!eventId) throw new Error('Event ID is required');
      const response = await calendarApi.getAttendees(eventId);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load attendees');
      }
      return response.value;
    },
  });
};
