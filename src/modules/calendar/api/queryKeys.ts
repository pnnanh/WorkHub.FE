import type { GetCalendarParams, SuggestTimesParams } from '../types/calendar.types';

const toNullable = (value: string | number | undefined) => value ?? null;

export const calendarKeys = {
  all: () => ['calendar'] as const,
  eventsRoot: () => ['calendar', 'events'] as const,
  events: (params: GetCalendarParams) =>
    [
      'calendar',
      'events',
      toNullable(params.userId),
      params.startDate,
      params.endDate,
    ] as const,
  event: (eventId?: string) => ['calendar', 'event', eventId ?? null] as const,
  conflicts: (params: { userId: string; startTime: string; endTime: string }) =>
    ['calendar', 'conflicts', params.userId, params.startTime, params.endTime] as const,
  availability: (params: { userId: string; startDate: string; endDate: string }) =>
    ['calendar', 'availability', params.userId, params.startDate, params.endDate] as const,
  suggestedTimes: (params: SuggestTimesParams) =>
    [
      'calendar',
      'suggested-times',
      [...params.attendeeIds].sort().join('|'),
      params.durationMinutes,
      params.startDate,
      params.endDate,
    ] as const,
  attendees: (eventId?: string) => ['calendar', 'event', eventId ?? null, 'attendees'] as const,
};
