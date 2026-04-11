import { ensureApiResponseSuccess, unwrapApiResponse, useApiMutation } from '@/core/hooks/useApi';
import type { ApiError } from '@/core/types/api.types';
import { useQueryClient } from '@tanstack/react-query';
import { meetingsApi } from '../api/meetings.api';
import { meetingKeys } from '../api/queryKeys';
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

  const createMeeting = useApiMutation<unknown, ApiError, CreateMeetingRequest>({
    mutationFn: async (data: CreateMeetingRequest) => unwrapApiResponse(await meetingsApi.createMeeting(data), 'Failed to create meeting'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.all() });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
    },
  });

  const updateMeeting = useApiMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<CreateMeetingRequest> }) =>
      unwrapApiResponse(await meetingsApi.updateMeeting(id, data), 'Failed to update meeting'),
    onSuccess: (_data, variables: { id: string; data: Partial<CreateMeetingRequest> }) => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.all() });
      queryClient.invalidateQueries({ queryKey: meetingKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
    },
  });

  const rescheduleMeeting = useApiMutation({
    mutationFn: async ({ id, data }: { id: string; data: RescheduleMeetingRequest }) =>
      unwrapApiResponse(await meetingsApi.rescheduleMeeting(id, data), 'Failed to reschedule meeting'),
    onSuccess: (_data, variables: { id: string; data: RescheduleMeetingRequest }) => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.all() });
      queryClient.invalidateQueries({ queryKey: meetingKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
    },
  });

  const addAttendee = useApiMutation<void, ApiError, { meetingId: string; data: AddAttendeeRequest }>({
    mutationFn: async ({ meetingId, data }: { meetingId: string; data: AddAttendeeRequest }) => {
      ensureApiResponseSuccess(await meetingsApi.addAttendee(meetingId, data), 'Failed to add attendee');
    },
    onSuccess: (_data, variables: { meetingId: string; data: AddAttendeeRequest }) => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.detail(variables.meetingId) });
      queryClient.invalidateQueries({ queryKey: meetingKeys.attendees(variables.meetingId) });
    },
  });

  const removeAttendee = useApiMutation<void, ApiError, { meetingId: string; userId: string }>({
    mutationFn: async ({ meetingId, userId }: { meetingId: string; userId: string }) => {
      ensureApiResponseSuccess(await meetingsApi.removeAttendee(meetingId, userId), 'Failed to remove attendee');
    },
    onSuccess: (_data, variables: { meetingId: string; userId: string }) => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.detail(variables.meetingId) });
      queryClient.invalidateQueries({ queryKey: meetingKeys.attendees(variables.meetingId) });
    },
  });

  const addAgendaItem = useApiMutation<void, ApiError, { meetingId: string; data: AddAgendaItemRequest }>({
    mutationFn: async ({ meetingId, data }: { meetingId: string; data: AddAgendaItemRequest }) => {
      ensureApiResponseSuccess(await meetingsApi.addAgendaItem(meetingId, data), 'Failed to add agenda item');
    },
    onSuccess: (_data, variables: { meetingId: string; data: AddAgendaItemRequest }) => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.detail(variables.meetingId) });
      queryClient.invalidateQueries({ queryKey: meetingKeys.agenda(variables.meetingId) });
    },
  });

  const startMeeting = useApiMutation({
    mutationFn: async (meetingId: string) => unwrapApiResponse(await meetingsApi.startMeeting(meetingId), 'Failed to start meeting'),
    onSuccess: (_data, meetingId: string) => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.all() });
      queryClient.invalidateQueries({ queryKey: meetingKeys.detail(meetingId) });
    },
  });

  const endMeeting = useApiMutation({
    mutationFn: async (meetingId: string) => unwrapApiResponse(await meetingsApi.endMeeting(meetingId), 'Failed to end meeting'),
    onSuccess: (_data, meetingId: string) => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.all() });
      queryClient.invalidateQueries({ queryKey: meetingKeys.detail(meetingId) });
    },
  });

  const addMinutes = useApiMutation({
    mutationFn: async ({ meetingId, data }: { meetingId: string; data: AddMinutesRequest }) =>
      unwrapApiResponse(await meetingsApi.addMinutes(meetingId, data), 'Failed to add minutes'),
    onSuccess: (_data, variables: { meetingId: string; data: AddMinutesRequest }) => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.detail(variables.meetingId) });
    },
  });

  const respondToMeeting = useApiMutation<void, ApiError, { meetingId: string; data: RespondMeetingRequest }>({
    mutationFn: async ({ meetingId, data }: { meetingId: string; data: RespondMeetingRequest }) => {
      ensureApiResponseSuccess(await meetingsApi.respondToMeeting(meetingId, data), 'Failed to respond to meeting');
    },
    onSuccess: (_data, variables: { meetingId: string; data: RespondMeetingRequest }) => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.detail(variables.meetingId) });
      queryClient.invalidateQueries({ queryKey: meetingKeys.attendees(variables.meetingId) });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
    },
  });

  const cancelMeeting = useApiMutation({
    mutationFn: async (meetingId: string) => unwrapApiResponse(await meetingsApi.cancelMeeting(meetingId), 'Failed to cancel meeting'),
    onSuccess: (_data, meetingId: string) => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.all() });
      queryClient.invalidateQueries({ queryKey: meetingKeys.detail(meetingId) });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
    },
  });

  const updateAgendaItem = useApiMutation<void, ApiError, { meetingId: string; itemId: string; data: Partial<AddAgendaItemRequest> }>({
    mutationFn: async ({ meetingId, itemId, data }: { meetingId: string; itemId: string; data: Partial<AddAgendaItemRequest> }) => {
      ensureApiResponseSuccess(await meetingsApi.updateAgendaItem(meetingId, itemId, data), 'Failed to update agenda item');
    },
    onSuccess: (_data, variables: { meetingId: string; itemId: string; data: Partial<AddAgendaItemRequest> }) => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.detail(variables.meetingId) });
      queryClient.invalidateQueries({ queryKey: meetingKeys.agenda(variables.meetingId) });
    },
  });

  const deleteAgendaItem = useApiMutation<void, ApiError, { meetingId: string; itemId: string }>({
    mutationFn: async ({ meetingId, itemId }: { meetingId: string; itemId: string }) => {
      ensureApiResponseSuccess(await meetingsApi.deleteAgendaItem(meetingId, itemId), 'Failed to delete agenda item');
    },
    onSuccess: (_data, variables: { meetingId: string; itemId: string }) => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.detail(variables.meetingId) });
      queryClient.invalidateQueries({ queryKey: meetingKeys.agenda(variables.meetingId) });
    },
  });

  const updateMinutes = useApiMutation({
    mutationFn: async ({ meetingId, data }: { meetingId: string; data: Partial<AddMinutesRequest> }) =>
      unwrapApiResponse(await meetingsApi.updateMinutes(meetingId, data), 'Failed to update minutes'),
    onSuccess: (_data, variables: { meetingId: string; data: Partial<AddMinutesRequest> }) => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.detail(variables.meetingId) });
    },
  });

  return {
    createMeeting,
    updateMeeting,
    rescheduleMeeting,
    addAttendee,
    removeAttendee,
    addAgendaItem,
    updateAgendaItem,
    deleteAgendaItem,
    startMeeting,
    endMeeting,
    addMinutes,
    updateMinutes,
    respondToMeeting,
    cancelMeeting,
  };
};
