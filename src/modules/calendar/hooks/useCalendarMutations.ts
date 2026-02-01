import { useApiMutation } from '@/core/hooks/useApi';
import { useQueryClient } from '@tanstack/react-query';
import { calendarApi } from '../api/calendar.api';
import type {
  CreateEventRequest,
  UpdateEventRequest,
  AddAttendeeRequest,
  MarkLeaveRequest,
  AttendeeResponseStatus,
} from '../types/calendar.types';

export const useCalendarMutations = () => {
  const queryClient = useQueryClient();

  const createEvent = useApiMutation({
    mutationFn: (data: CreateEventRequest) => calendarApi.createEvent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar', 'events'] });
    },
  });

  const updateEvent = useApiMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateEventRequest }) =>
      calendarApi.updateEvent(id, data),
    onSuccess: (_data, variables: { id: string; data: UpdateEventRequest }) => {
      queryClient.invalidateQueries({ queryKey: ['calendar', 'events'] });
      queryClient.invalidateQueries({ queryKey: ['calendar', 'events', variables.id] });
    },
  });

  const deleteEvent = useApiMutation({
    mutationFn: (id: string) => calendarApi.deleteEvent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar', 'events'] });
    },
  });

  const addAttendee = useApiMutation({
    mutationFn: ({ eventId, data }: { eventId: string; data: AddAttendeeRequest }) =>
      calendarApi.addAttendee(eventId, data),
    onSuccess: (_data, variables: { eventId: string; data: AddAttendeeRequest }) => {
      queryClient.invalidateQueries({ queryKey: ['calendar', 'events'] });
      queryClient.invalidateQueries({ queryKey: ['calendar', 'events', variables.eventId] });
    },
  });

  const removeAttendee = useApiMutation({
    mutationFn: ({ eventId, userId }: { eventId: string; userId: string }) =>
      calendarApi.removeAttendee(eventId, userId),
    onSuccess: (_data, variables: { eventId: string; userId: string }) => {
      queryClient.invalidateQueries({ queryKey: ['calendar', 'events'] });
      queryClient.invalidateQueries({ queryKey: ['calendar', 'events', variables.eventId] });
    },
  });

  const markLeave = useApiMutation({
    mutationFn: (data: MarkLeaveRequest) => calendarApi.markLeave(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar', 'events'] });
    },
  });

  const respondToEvent = useApiMutation({
    mutationFn: ({ eventId, status }: { eventId: string; status: AttendeeResponseStatus }) =>
      calendarApi.respondToEvent(eventId, status),
    onSuccess: (_data, variables: { eventId: string; status: AttendeeResponseStatus }) => {
      queryClient.invalidateQueries({ queryKey: ['calendar', 'events'] });
      queryClient.invalidateQueries({ queryKey: ['calendar', 'events', variables.eventId] });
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
