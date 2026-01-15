import { request } from '@/core/api/axios.config';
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
} from '../types/meeting.types';

export const meetingsApi = {
  createMeeting: (data: CreateMeetingRequest) =>
    request<MeetingDetails>({
      url: '/api/v1/meetings',
      method: 'POST',
      data,
    }),

  getMeeting: (id: string) =>
    request<MeetingDetails>({
      url: `/api/v1/meetings/${id}`,
      method: 'GET',
    }),

  listMeetings: (params?: GetMeetingsParams) =>
    request<PaginatedResponse<Meeting>>({
      url: '/api/v1/meetings',
      method: 'GET',
      params: params as unknown as Record<string, unknown>,
    }),

  addAttendee: (meetingId: string, data: AddAttendeeRequest) =>
    request<void>({
      url: `/api/v1/meetings/${meetingId}/attendees`,
      method: 'POST',
      data,
    }),

  rescheduleMeeting: (meetingId: string, data: RescheduleMeetingRequest) =>
    request<MeetingDetails>({
      url: `/api/v1/meetings/${meetingId}/reschedule`,
      method: 'PUT',
      data,
    }),

  addAgendaItem: (meetingId: string, data: AddAgendaItemRequest) =>
    request<void>({
      url: `/api/v1/meetings/${meetingId}/agenda`,
      method: 'POST',
      data,
    }),

  startMeeting: (meetingId: string) =>
    request<MeetingDetails>({
      url: `/api/v1/meetings/${meetingId}/start`,
      method: 'POST',
    }),

  endMeeting: (meetingId: string) =>
    request<MeetingDetails>({
      url: `/api/v1/meetings/${meetingId}/end`,
      method: 'POST',
    }),

  addMinutes: (meetingId: string, data: AddMinutesRequest) =>
    request<MeetingDetails>({
      url: `/api/v1/meetings/${meetingId}/minutes`,
      method: 'POST',
      data,
    }),
};
