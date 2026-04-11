import { ensureApiResponseSuccess, unwrapApiResponse, useApiMutation } from '@/core/hooks/useApi';
import type { ApiError } from '@/core/types/api.types';
import { useQueryClient } from '@tanstack/react-query';
import { calendarApi } from '../api/calendar.api';
import { calendarKeys } from '../api/queryKeys';
import type {
  CreateEventRequest,
  UpdateEventRequest,
  AddAttendeeRequest,
  MarkLeaveRequest,
  AttendeeResponseStatus,
} from '../types/calendar.types';

export const useCalendarMutations = () => {
  const queryClient = useQueryClient();

  const createEvent = useApiMutation<unknown, ApiError, CreateEventRequest>({
    mutationFn: async (data: CreateEventRequest) => unwrapApiResponse(await calendarApi.createEvent(data), 'Failed to create event'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: calendarKeys.eventsRoot() });
    },
  });

  const updateEvent = useApiMutation<unknown, ApiError, { id: string; data: UpdateEventRequest }>({
    mutationFn: async ({ id, data }: { id: string; data: UpdateEventRequest }) =>
      unwrapApiResponse(await calendarApi.updateEvent(id, data), 'Failed to update event'),
    onSuccess: (_data, variables: { id: string; data: UpdateEventRequest }) => {
      queryClient.invalidateQueries({ queryKey: calendarKeys.eventsRoot() });
      queryClient.invalidateQueries({ queryKey: calendarKeys.event(variables.id) });
    },
  });

  const deleteEvent = useApiMutation<void, ApiError, string>({
    mutationFn: async (id: string) => {
      ensureApiResponseSuccess(await calendarApi.deleteEvent(id), 'Failed to delete event');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: calendarKeys.eventsRoot() });
    },
  });

  const addAttendee = useApiMutation<void, ApiError, { eventId: string; data: AddAttendeeRequest }>({
    mutationFn: async ({ eventId, data }: { eventId: string; data: AddAttendeeRequest }) => {
      ensureApiResponseSuccess(await calendarApi.addAttendee(eventId, data), 'Failed to add attendee');
    },
    onSuccess: (_data, variables: { eventId: string; data: AddAttendeeRequest }) => {
      queryClient.invalidateQueries({ queryKey: calendarKeys.eventsRoot() });
      queryClient.invalidateQueries({ queryKey: calendarKeys.event(variables.eventId) });
      queryClient.invalidateQueries({ queryKey: calendarKeys.attendees(variables.eventId) });
    },
  });

  const removeAttendee = useApiMutation<void, ApiError, { eventId: string; userId: string }>({
    mutationFn: async ({ eventId, userId }: { eventId: string; userId: string }) => {
      ensureApiResponseSuccess(await calendarApi.removeAttendee(eventId, userId), 'Failed to remove attendee');
    },
    onSuccess: (_data, variables: { eventId: string; userId: string }) => {
      queryClient.invalidateQueries({ queryKey: calendarKeys.eventsRoot() });
      queryClient.invalidateQueries({ queryKey: calendarKeys.event(variables.eventId) });
      queryClient.invalidateQueries({ queryKey: calendarKeys.attendees(variables.eventId) });
    },
  });

  const markLeave = useApiMutation<unknown, ApiError, MarkLeaveRequest>({
    mutationFn: async (data: MarkLeaveRequest) => unwrapApiResponse(await calendarApi.markLeave(data), 'Failed to mark leave'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: calendarKeys.eventsRoot() });
    },
  });

  const respondToEvent = useApiMutation<void, ApiError, { eventId: string; status: AttendeeResponseStatus }>({
    mutationFn: async ({ eventId, status }: { eventId: string; status: AttendeeResponseStatus }) => {
      ensureApiResponseSuccess(await calendarApi.respondToEvent(eventId, status), 'Failed to respond to event');
    },
    onSuccess: (_data, variables: { eventId: string; status: AttendeeResponseStatus }) => {
      queryClient.invalidateQueries({ queryKey: calendarKeys.eventsRoot() });
      queryClient.invalidateQueries({ queryKey: calendarKeys.event(variables.eventId) });
      queryClient.invalidateQueries({ queryKey: calendarKeys.attendees(variables.eventId) });
    },
  });

  return {
    createEvent,
    updateEvent,
    deleteEvent,
    addAttendee,
    removeAttendee,
    markLeave,
    respondToEvent,
  };
};
