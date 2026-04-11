import { createClientApiError, unwrapApiResponse, useApiQuery } from '@/core/hooks/useApi';
import { calendarApi } from '../api/calendar.api';
import { calendarKeys } from '../api/queryKeys';
import type { ApiError } from '@/core/types/api.types';
import type { EventAttendee } from '../types/calendar.types';

export const useEventAttendees = (eventId?: string) => {
  return useApiQuery<EventAttendee[], ApiError>({
    queryKey: calendarKeys.attendees(eventId),
    enabled: Boolean(eventId),
    queryFn: async () => {
      if (!eventId) throw createClientApiError('Event ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await calendarApi.getAttendees(eventId);
      return unwrapApiResponse(response, 'Failed to load attendees');
    },
  });
};
