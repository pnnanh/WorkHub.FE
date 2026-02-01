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
  AgendaItem,
  MeetingAttendee,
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

  updateMeeting: (id: string, data: Partial<CreateMeetingRequest>) =>
    request<MeetingDetails>({
      url: API_ENDPOINTS.meetings.update(id),
      method: 'PUT',
      data,
    }),

  listMeetings: (params?: GetMeetingsParams) =>
    request<PaginatedResponse<Meeting>>({
      url: API_ENDPOINTS.meetings.list,
      method: 'GET',
      params: params as unknown as Record<string, unknown>,
    }),

  searchMeetings: (params: { query: string } & GetMeetingsParams) =>
    request<PaginatedResponse<Meeting>>({
      url: API_ENDPOINTS.meetings.search,
      method: 'GET',
      params: params as unknown as Record<string, unknown>,
    }),

  getUpcomingMeetings: (limit: number = 5) =>
    request<Meeting[]>({
      url: API_ENDPOINTS.meetings.upcoming,
      method: 'GET',
      params: { limit },
    }),

  addAttendee: (meetingId: string, data: AddAttendeeRequest) =>
    request<void>({
      url: API_ENDPOINTS.meetings.addAttendee(meetingId),
      method: 'POST',
      data,
    }),

  removeAttendee: (meetingId: string, userId: string) =>
    request<void>({
      url: API_ENDPOINTS.meetings.removeAttendee(meetingId, userId),
      method: 'DELETE',
    }),

  getMeetingAttendees: (meetingId: string) =>
    request<MeetingAttendee[]>({
      url: API_ENDPOINTS.meetings.getAttendees(meetingId),
      method: 'GET',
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

  getAgenda: (meetingId: string) =>
    request<AgendaItem[]>({
      url: API_ENDPOINTS.meetings.getAgenda(meetingId),
      method: 'GET',
    }),

  updateAgendaItem: (meetingId: string, itemId: string, data: Partial<AddAgendaItemRequest>) =>
    request<void>({
      url: API_ENDPOINTS.meetings.updateAgenda(meetingId, itemId),
      method: 'PUT',
      data,
    }),

  deleteAgendaItem: (meetingId: string, itemId: string) =>
    request<void>({
      url: API_ENDPOINTS.meetings.deleteAgenda(meetingId, itemId),
      method: 'DELETE',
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

  updateMinutes: (meetingId: string, data: Partial<AddMinutesRequest>) =>
    request<MeetingDetails>({
      url: API_ENDPOINTS.meetings.updateMinutes(meetingId),
      method: 'PUT',
      data,
    }),

  addNotes: (meetingId: string, notes: string) =>
    request<void>({
      url: API_ENDPOINTS.meetings.addNotes(meetingId),
      method: 'POST',
      data: { notes },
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
      method: 'DELETE',
    }),
};

