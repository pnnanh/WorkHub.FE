import { request } from '@/core/api/axios.config';
import type {  CalendarEvent,
  CalendarEventDetails,
  CreateEventRequest,
  UpdateEventRequest,
  AddAttendeeRequest,
  MarkLeaveRequest,
  GetCalendarParams,
  SuggestTimesParams,
  TimeSlot,
} from '../types/calendar.types';

export const calendarApi = {
  createEvent: (data: CreateEventRequest) =>
    request<CalendarEventDetails>({
      url: '/api/v1/calendar/events',
      method: 'POST',
      data,
    }),

  updateEvent: (id: string, data: UpdateEventRequest) =>
    request<CalendarEventDetails>({
      url: `/api/v1/calendar/events/${id}`,
      method: 'PUT',
      data,
    }),

  deleteEvent: (id: string) =>
    request<void>({
      url: `/api/v1/calendar/events/${id}`,
      method: 'DELETE',
    }),

  getEvent: (id: string) =>
    request<CalendarEventDetails>({
      url: `/api/v1/calendar/events/${id}`,
      method: 'GET',
    }),

  getCalendar: (params: GetCalendarParams) =>
    request<CalendarEvent[]>({
      url: '/api/v1/calendar',
      method: 'GET',
      params: params as unknown as Record<string, unknown>,
    }),

  addAttendee: (eventId: string, data: AddAttendeeRequest) =>
    request<void>({
      url: `/api/v1/calendar/events/${eventId}/attendees`,
      method: 'POST',
      data,
    }),

  removeAttendee: (eventId: string, userId: string) =>
    request<void>({
      url: `/api/v1/calendar/events/${eventId}/attendees/${userId}`,
      method: 'DELETE',
    }),

  suggestTimes: (params: SuggestTimesParams) =>
    request<TimeSlot[]>({
      url: '/api/v1/calendar/suggest-times',
      method: 'GET',
      params: {
        ...params,
        attendeeIds: params.attendeeIds.join(','),
      },
    }),

  markLeave: (data: MarkLeaveRequest) =>
    request<CalendarEventDetails>({
      url: '/api/v1/calendar/leave',
      method: 'POST',
      data,
    }),
};
