import { useApiMutation } from '@/core/hooks/useApi';
import { useQueryClient } from '@tanstack/react-query';
import { meetingsApi } from '../api/meetings.api';
import type {
  CreateMeetingRequest,
  RescheduleMeetingRequest,
  AddAttendeeRequest,
  AddAgendaItemRequest,
  AddMinutesRequest,
  RespondMeetingRequest,
} from '../types/meeting.types';

export const useMeetingMutations = () => {
  const queryClient = useQueryClient();

  const createMeeting = useApiMutation({
    mutationFn: (data: CreateMeetingRequest) => meetingsApi.createMeeting(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
    },
  });

  const rescheduleMeeting = useApiMutation({
    mutationFn: ({ id, data }: { id: string; data: RescheduleMeetingRequest }) =>
      meetingsApi.rescheduleMeeting(id, data),
    onSuccess: (_data, variables: { id: string; data: RescheduleMeetingRequest }) => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
      queryClient.invalidateQueries({ queryKey: ['meetings', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
    },
  });

  const addAttendee = useApiMutation({
    mutationFn: ({ meetingId, data }: { meetingId: string; data: AddAttendeeRequest }) =>
      meetingsApi.addAttendee(meetingId, data),
    onSuccess: (_data, variables: { meetingId: string; data: AddAttendeeRequest }) => {
      queryClient.invalidateQueries({ queryKey: ['meetings', variables.meetingId] });
    },
  });

  const removeAttendee = useApiMutation({
    mutationFn: ({ meetingId, userId }: { meetingId: string; userId: string }) =>
      meetingsApi.removeAttendee(meetingId, userId),
    onSuccess: (_data, variables: { meetingId: string; userId: string }) => {
      queryClient.invalidateQueries({ queryKey: ['meetings', variables.meetingId] });
    },
  });

  const addAgendaItem = useApiMutation({
    mutationFn: ({ meetingId, data }: { meetingId: string; data: AddAgendaItemRequest }) =>
      meetingsApi.addAgendaItem(meetingId, data),
    onSuccess: (_data, variables: { meetingId: string; data: AddAgendaItemRequest }) => {
      queryClient.invalidateQueries({ queryKey: ['meetings', variables.meetingId] });
    },
  });

  const startMeeting = useApiMutation({
    mutationFn: (meetingId: string) => meetingsApi.startMeeting(meetingId),
    onSuccess: (_data, meetingId: string) => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
      queryClient.invalidateQueries({ queryKey: ['meetings', meetingId] });
    },
  });

  const endMeeting = useApiMutation({
    mutationFn: (meetingId: string) => meetingsApi.endMeeting(meetingId),
    onSuccess: (_data, meetingId: string) => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
      queryClient.invalidateQueries({ queryKey: ['meetings', meetingId] });
    },
  });

  const addMinutes = useApiMutation({
    mutationFn: ({ meetingId, data }: { meetingId: string; data: AddMinutesRequest }) =>
      meetingsApi.addMinutes(meetingId, data),
    onSuccess: (_data, variables: { meetingId: string; data: AddMinutesRequest }) => {
      queryClient.invalidateQueries({ queryKey: ['meetings', variables.meetingId] });
    },
  });

  const respondToMeeting = useApiMutation({
    mutationFn: ({ meetingId, data }: { meetingId: string; data: RespondMeetingRequest }) =>
      meetingsApi.respondToMeeting(meetingId, data),
    onSuccess: (_data, variables: { meetingId: string; data: RespondMeetingRequest }) => {
      queryClient.invalidateQueries({ queryKey: ['meetings', variables.meetingId] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
    },
  });

  const cancelMeeting = useApiMutation({
    mutationFn: (meetingId: string) => meetingsApi.cancelMeeting(meetingId),
    onSuccess: (_data, meetingId: string) => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
      queryClient.invalidateQueries({ queryKey: ['meetings', meetingId] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
    },
  });

  return {
    createMeeting,
    rescheduleMeeting,
    addAttendee,
    removeAttendee,
    addAgendaItem,
    startMeeting,
    endMeeting,
    addMinutes,
    respondToMeeting,
    cancelMeeting,
  };
};
