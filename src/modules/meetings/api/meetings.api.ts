import { request } from '@/core/api/axios.config';
import { API_ENDPOINTS } from '@/config/api.config';
import { PaginatedResponse } from '@/core/types/api.types';
import type {
  Meeting,
  MeetingDetails,
  CreateMeetingRequest,
  RescheduleMeetingRequest,
  AddAttendeeRequest,
  AddAgendaItemRequest,
  AddMinutesRequest,
  GetMeetingsParams,
  RespondMeetingRequest,
} from '../types/meeting.types';

export const meetingsApi = {
  createMeeting: (data: CreateMeetingRequest) =>
    request<MeetingDetails>({
      url: API_ENDPOINTS.meetings.create,
      method: 'POST',
      data,
    }),

  getMeeting: (id: string) =>
    request<MeetingDetails>({
      url: API_ENDPOINTS.meetings.get(id),
      method: 'GET',
    }),

  listMeetings: (params?: GetMeetingsParams) =>
    request<PaginatedResponse<Meeting>>({
      url: API_ENDPOINTS.meetings.list,
      method: 'GET',
      params: params as unknown as Record<string, unknown>,
    }),

  addAttendee: (meetingId: string, data: AddAttendeeRequest) =>
    request<void>({
      url: API_ENDPOINTS.meetings.addAttendee(meetingId),
      method: 'POST',
      data,
    }),

  rescheduleMeeting: (meetingId: string, data: RescheduleMeetingRequest) =>
    request<MeetingDetails>({
      url: API_ENDPOINTS.meetings.reschedule(meetingId),
      method: 'PUT',
      data,
    }),

  addAgendaItem: (meetingId: string, data: AddAgendaItemRequest) =>
    request<void>({
      url: API_ENDPOINTS.meetings.addAgenda(meetingId),
      method: 'POST',
      data,
    }),

  startMeeting: (meetingId: string) =>
    request<MeetingDetails>({
      url: API_ENDPOINTS.meetings.start(meetingId),
      method: 'POST',
    }),

  endMeeting: (meetingId: string) =>
    request<MeetingDetails>({
      url: API_ENDPOINTS.meetings.end(meetingId),
      method: 'POST',
    }),

  addMinutes: (meetingId: string, data: AddMinutesRequest) =>
    request<MeetingDetails>({
      url: API_ENDPOINTS.meetings.addMinutes(meetingId),
      method: 'POST',
      data,
    }),

  respondToMeeting: (meetingId: string, data: RespondMeetingRequest) =>
    request<void>({
      url: API_ENDPOINTS.meetings.respond(meetingId),
      method: 'PUT',
      data,
    }),

  cancelMeeting: (meetingId: string) =>
    request<MeetingDetails>({
      url: API_ENDPOINTS.meetings.cancel(meetingId),
      method: 'POST',
    }),
};
