import { request } from '@/core/api/axios.config';
import { API_ENDPOINTS } from '@/config/api.config';
import type {
  CalendarEvent,
  CalendarEventDetails,
  CreateEventRequest,
  UpdateEventRequest,
  AddAttendeeRequest,
  MarkLeaveRequest,
  GetCalendarParams,
  SuggestTimesParams,
  TimeSlot,
  AttendeeResponseStatus,
  EventAttendee,
} from '../types/calendar.types';

export const calendarApi = {
  createEvent: (data: CreateEventRequest) =>
    request<CalendarEventDetails>({
      url: API_ENDPOINTS.calendar.createEvent,
      method: 'POST',
      data,
    }),

  updateEvent: (id: string, data: UpdateEventRequest) =>
    request<CalendarEventDetails>({
      url: API_ENDPOINTS.calendar.updateEvent(id),
      method: 'PUT',
      data,
    }),

  deleteEvent: (id: string) =>
    request<void>({
      url: API_ENDPOINTS.calendar.deleteEvent(id),
      method: 'DELETE',
    }),

  getEvent: (id: string) =>
    request<CalendarEventDetails>({
      url: API_ENDPOINTS.calendar.getEvent(id),
      method: 'GET',
    }),

  getCalendar: (params: GetCalendarParams) =>
    request<CalendarEvent[]>({
      url: API_ENDPOINTS.calendar.getCalendar,
      method: 'GET',
      params: params as unknown as Record<string, unknown>,
    }),

  addAttendee: (eventId: string, data: AddAttendeeRequest) =>
    request<void>({
      url: API_ENDPOINTS.calendar.addAttendee(eventId),
      method: 'POST',
      data,
    }),

  removeAttendee: (eventId: string, userId: string) =>
    request<void>({
      url: API_ENDPOINTS.calendar.removeAttendee(eventId, userId),
      method: 'DELETE',
    }),

  suggestTimes: (params: SuggestTimesParams) =>
    request<TimeSlot[]>({
      url: API_ENDPOINTS.calendar.suggestTimes,
      method: 'GET',
      params: params as unknown as Record<string, unknown>,
    }),

  markLeave: async (data: MarkLeaveRequest) => {
    // BE returns the new event's Guid on success; follow-up GET to return the full event details.
    const createResponse = await request<string>({
      url: API_ENDPOINTS.calendar.markLeave,
      method: 'POST',
      data,
    });
    if (!createResponse.isSuccess || !createResponse.value) {
      return createResponse as unknown as Awaited<ReturnType<typeof calendarApi.getEvent>>;
    }
    return request<CalendarEventDetails>({
      url: API_ENDPOINTS.calendar.getEvent(createResponse.value),
      method: 'GET',
    });
  },

  respondToEvent: (id: string, status: AttendeeResponseStatus) =>
    request<void>({
      url: API_ENDPOINTS.calendar.respondToEvent(id),
      method: 'PUT',
      data: { status },
    }),

  deleteEventOccurrence: (id: string, occurrenceStartUtc: string) =>
    request<void>({
      url: API_ENDPOINTS.calendar.deleteOccurrence(id),
      // POST instead of DELETE: DELETE+body is stripped by some proxies (RFC 7231).
      method: 'POST',
      data: { occurrenceStartUtc },
    }),

  deleteEventSeries: (id: string) =>
    request<void>({
      url: API_ENDPOINTS.calendar.deleteSeries(id),
      method: 'DELETE',
    }),

  getAttendees: (id: string) =>
    request<EventAttendee[]>({
      url: API_ENDPOINTS.calendar.getAttendees(id),
      method: 'GET',
    }),

  checkConflicts: (params: { userId: string; startTime: string; endTime: string }) =>
    request<boolean>({
      url: API_ENDPOINTS.calendar.conflictCheck,
      method: 'GET',
      params: params as unknown as Record<string, unknown>,
    }),

  getUserAvailability: (params: { userId: string; startDate: string; endDate: string }) =>
    request<TimeSlot[]>({
      url: API_ENDPOINTS.calendar.availability,
      method: 'GET',
      params,
    }),
};

