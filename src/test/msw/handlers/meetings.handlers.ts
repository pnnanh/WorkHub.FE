import { http, HttpResponse } from 'msw';
import {
  type MeetingDetails,
  type CreateMeetingRequest,
  type MeetingAttendee,
  MeetingStatus,
  AttendeeResponseStatus,
} from '@/modules/meetings/types/meeting.types';
import { createErrorResponse, createPaginatedResponse, createSuccessResponse } from '../response-helpers';
import { API_PREFIX, getPaginationParams } from '../constants';

type UpdateMeetingPayload = Partial<CreateMeetingRequest> & { status?: MeetingStatus };

const mockParticipants: Record<string, MeetingAttendee[]> = {
  'meeting-1': [
    {
      id: 'participant-1',
      meetingId: 'meeting-1',
      userId: 'user-1',
      isRequired: true,
      responseStatus: AttendeeResponseStatus.Accepted,
      joinedAt: new Date('2024-03-18T14:00:00').toISOString(),
    },
    {
      id: 'participant-2',
      meetingId: 'meeting-1',
      userId: 'user-2',
      isRequired: true,
      responseStatus: AttendeeResponseStatus.Accepted,
    },
  ],
  'meeting-2': [
    {
      id: 'participant-3',
      meetingId: 'meeting-2',
      userId: 'user-2',
      isRequired: true,
      responseStatus: AttendeeResponseStatus.Accepted,
    },
  ],
};

const mockMeetings: MeetingDetails[] = [
  {
    id: 'meeting-1',
    organizerId: 'user-1',
    title: 'Sprint Planning',
    description: 'Planning for Sprint 15',
    startTime: new Date('2024-03-18T14:00:00').toISOString(),
    endTime: new Date('2024-03-18T16:00:00').toISOString(),
    status: MeetingStatus.Scheduled,
    location: 'Virtual',
    meetingUrl: 'https://meet.example.com/sprint-planning',
    createdAt: new Date('2024-03-10').toISOString(),
    updatedAt: new Date('2024-03-10').toISOString(),
    attendees: mockParticipants['meeting-1'],
    agendaItems: [],
    actionItems: [],
  },
  {
    id: 'meeting-2',
    organizerId: 'user-2',
    title: 'Client Presentation',
    description: 'Q1 Results presentation to client',
    startTime: new Date('2024-03-25T10:00:00').toISOString(),
    endTime: new Date('2024-03-25T11:30:00').toISOString(),
    status: MeetingStatus.Scheduled,
    location: 'Conference Room B',
    meetingUrl: 'https://meet.example.com/client-presentation',
    createdAt: new Date('2024-03-05').toISOString(),
    updatedAt: new Date('2024-03-12').toISOString(),
    attendees: mockParticipants['meeting-2'],
    agendaItems: [],
    actionItems: [],
  },
];

const paginate = <T,>(items: T[], page: number, pageSize: number) => {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
};

const findMeetingIndex = (id: string) => mockMeetings.findIndex((meeting) => meeting.id === id);

export const meetingHandlers = [
  http.get(`${API_PREFIX}/meetings/upcoming`, ({ request }) => {
    const url = new URL(request.url);
    const limit = parseInt(url.searchParams.get('limit') ?? '5', 10);

    const now = new Date();
    const upcoming = [...mockMeetings]
      .filter((m) => m.status === MeetingStatus.Scheduled && new Date(m.startTime) >= now)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
      .slice(0, limit);

    return HttpResponse.json(createSuccessResponse(upcoming));
  }),

  http.get(`${API_PREFIX}/meetings`, ({ request }) => {
    const url = new URL(request.url);
    const { page, pageSize } = getPaginationParams(url);
    const statusParam = url.searchParams.get('status');
    const startDate = url.searchParams.get('startDate');

    let filteredMeetings = [...mockMeetings];

    if (statusParam !== null) {
      const statusValue = Number(statusParam);
      if (!Number.isNaN(statusValue)) {
        filteredMeetings = filteredMeetings.filter((meeting) => meeting.status === statusValue);
      }
    }

    if (startDate) {
      const start = new Date(startDate);
      filteredMeetings = filteredMeetings.filter((meeting) => new Date(meeting.startTime) >= start);
    }

    const items = paginate(filteredMeetings, page, pageSize);

    return HttpResponse.json(createPaginatedResponse(items, page, pageSize, filteredMeetings.length));
  }),

  http.get(`${API_PREFIX}/meetings/:id`, ({ params }) => {
    const meeting = mockMeetings.find((m) => m.id === params.id);

    if (!meeting) {
      return HttpResponse.json(createErrorResponse('Meeting not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    return HttpResponse.json(createSuccessResponse<MeetingDetails>(meeting));
  }),

  http.post(`${API_PREFIX}/meetings`, async ({ request }) => {
    const body = (await request.json()) as CreateMeetingRequest;

    const attendees: MeetingAttendee[] = (body.attendeeIds ?? []).map((userId, index) => ({
      id: `participant-${Date.now()}-${index}`,
      meetingId: '',
      userId,
      isRequired: body.requiredAttendeeIds?.includes(userId) ?? false,
      responseStatus: AttendeeResponseStatus.Pending,
    }));

    const newMeetingId = `meeting-${Date.now()}`;
    attendees.forEach((attendee) => (attendee.meetingId = newMeetingId));

    const newMeeting: MeetingDetails = {
      id: newMeetingId,
      organizerId: 'user-1',
      title: body.title,
      description: body.description,
      startTime: body.startTime,
      endTime: body.endTime,
      status: MeetingStatus.Scheduled,
      location: body.location,
      meetingUrl: body.meetingUrl,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      attendees,
      agendaItems: [],
      actionItems: [],
    };

    mockParticipants[newMeetingId] = attendees;
    mockMeetings.push(newMeeting);

    return HttpResponse.json(createSuccessResponse<MeetingDetails>(newMeeting), { status: 201 });
  }),

  http.put(`${API_PREFIX}/meetings/:id`, async ({ params, request }) => {
    const body = (await request.json()) as UpdateMeetingPayload;
    const meetingIndex = findMeetingIndex(params.id as string);

    if (meetingIndex === -1) {
      return HttpResponse.json(createErrorResponse('Meeting not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    const updatedMeeting: MeetingDetails = {
      ...mockMeetings[meetingIndex],
      ...body,
      status: body.status ?? mockMeetings[meetingIndex].status,
      updatedAt: new Date().toISOString(),
    };

    mockMeetings[meetingIndex] = updatedMeeting;

    return HttpResponse.json(createSuccessResponse<MeetingDetails>(updatedMeeting));
  }),

  http.delete(`${API_PREFIX}/meetings/:id`, ({ params }) => {
    const meetingIndex = findMeetingIndex(params.id as string);

    if (meetingIndex === -1) {
      return HttpResponse.json(createErrorResponse('Meeting not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    mockMeetings.splice(meetingIndex, 1);
    delete mockParticipants[params.id as string];

    return HttpResponse.json(createSuccessResponse<void>(undefined));
  }),

  http.get(`${API_PREFIX}/meetings/:id/participants`, ({ params, request }) => {
    const url = new URL(request.url);
    const { page, pageSize } = getPaginationParams(url);
    const participants = mockParticipants[params.id as string] ?? [];
    const items = paginate(participants, page, pageSize);

    return HttpResponse.json(createPaginatedResponse(items, page, pageSize, participants.length));
  }),

  http.post(`${API_PREFIX}/meetings/:id/participants`, async ({ params, request }) => {
    const body = (await request.json()) as { userId: string };
    const meetingId = params.id as string;

    const newParticipant: MeetingAttendee = {
      id: `participant-${Date.now()}`,
      meetingId,
      userId: body.userId,
      isRequired: false,
      responseStatus: AttendeeResponseStatus.Pending,
    };

    if (!mockParticipants[meetingId]) {
      mockParticipants[meetingId] = [];
    }

    mockParticipants[meetingId].push(newParticipant);

    const meetingIndex = findMeetingIndex(meetingId);
    if (meetingIndex !== -1) {
      mockMeetings[meetingIndex] = {
        ...mockMeetings[meetingIndex],
        attendees: mockParticipants[meetingId],
      };
    }

    return HttpResponse.json(createSuccessResponse<MeetingAttendee>(newParticipant), { status: 201 });
  }),

  http.put(`${API_PREFIX}/meetings/:meetingId/participants/:participantId`, async ({ params, request }) => {
    const body = (await request.json()) as { status: AttendeeResponseStatus };
    const { meetingId, participantId } = params as { [key: string]: string };
    const participants = mockParticipants[meetingId];

    if (!participants) {
      return HttpResponse.json(createErrorResponse('Meeting not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    const participant = participants.find((p) => p.id === participantId);

    if (!participant) {
      return HttpResponse.json(createErrorResponse('Participant not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    participant.responseStatus = body.status;

    return HttpResponse.json(createSuccessResponse<MeetingAttendee>(participant));
  }),
];
