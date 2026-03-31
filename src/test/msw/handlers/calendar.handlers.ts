import { http, HttpResponse } from 'msw';
import type {
  CalendarEventDetails,
  CreateEventRequest,
  EventAttendee,
  UpdateEventRequest,
} from '@/modules/calendar/types/calendar.types';
import { AttendeeResponseStatus, EventType } from '@/modules/calendar/types/calendar.types';
import { createErrorResponse, createPaginatedResponse, createSuccessResponse } from '../response-helpers';
import { API_PREFIX, getPaginationParams } from '../constants';

const mockEvents: CalendarEventDetails[] = [
  {
    id: 'event-1',
    creatorId: 'user-1',
    creatorName: 'John Doe',
    title: 'Team Standup',
    description: 'Daily team standup meeting',
    startTime: new Date('2024-03-15T09:00:00').toISOString(),
    endTime: new Date('2024-03-15T09:30:00').toISOString(),
    eventType: EventType.Meeting,
    location: 'Conference Room A',
    isAllDay: false,
    createdAt: new Date('2024-03-01').toISOString(),
    updatedAt: new Date('2024-03-01').toISOString(),
    attendees: [
      {
        id: 'event-1-attendee-1',
        eventId: 'event-1',
        userId: 'user-1',
        userName: 'John Doe',
        responseStatus: AttendeeResponseStatus.Accepted,
        addedAt: new Date('2024-03-01').toISOString(),
      },
      {
        id: 'event-1-attendee-2',
        eventId: 'event-1',
        userId: 'user-2',
        userName: 'Jane Smith',
        responseStatus: AttendeeResponseStatus.Pending,
        addedAt: new Date('2024-03-01').toISOString(),
      },
    ],
  },
  {
    id: 'event-2',
    creatorId: 'user-2',
    creatorName: 'Jane Smith',
    title: 'Product Launch',
    description: 'New product release event',
    startTime: new Date('2024-03-20T00:00:00').toISOString(),
    endTime: new Date('2024-03-20T23:59:59').toISOString(),
    eventType: EventType.Personal,
    isAllDay: true,
    createdAt: new Date('2024-02-15').toISOString(),
    updatedAt: new Date('2024-02-20').toISOString(),
    attendees: [
      {
        id: 'event-2-attendee-1',
        eventId: 'event-2',
        userId: 'user-2',
        userName: 'Jane Smith',
        responseStatus: AttendeeResponseStatus.Accepted,
        addedAt: new Date('2024-02-15').toISOString(),
      },
    ],
  },
  {
    id: 'event-3',
    creatorId: 'user-1',
    creatorName: 'John Doe',
    title: 'Project Deadline',
    description: 'Final deadline for Q1 project',
    startTime: new Date('2024-03-31T17:00:00').toISOString(),
    endTime: new Date('2024-03-31T17:00:00').toISOString(),
    eventType: EventType.TaskDeadline,
    isAllDay: false,
    createdAt: new Date('2024-02-01').toISOString(),
    attendees: [
      {
        id: 'event-3-attendee-1',
        eventId: 'event-3',
        userId: 'user-1',
        userName: 'John Doe',
        responseStatus: AttendeeResponseStatus.Accepted,
        addedAt: new Date('2024-02-01').toISOString(),
      },
    ],
  },
];

const paginate = <T,>(items: T[], page: number, pageSize: number) => {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
};

const createAttendees = (eventId: string, attendeeIds: string[] = []): EventAttendee[] => {
  return attendeeIds.map((userId, index) => ({
    id: `${eventId}-attendee-${index + 1}`,
    eventId,
    userId,
    responseStatus: AttendeeResponseStatus.Pending,
    addedAt: new Date().toISOString(),
  }));
};

export const calendarHandlers = [
  http.get(`${API_PREFIX}/calendar/events`, ({ request }) => {
    const url = new URL(request.url);
    const { page, pageSize } = getPaginationParams(url);
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');
    const typeParam = url.searchParams.get('eventType') ?? url.searchParams.get('type');

    let filteredEvents = [...mockEvents];

    if (startDate) {
      filteredEvents = filteredEvents.filter((event) => new Date(event.startTime) >= new Date(startDate));
    }

    if (endDate) {
      filteredEvents = filteredEvents.filter((event) => new Date(event.endTime) <= new Date(endDate));
    }

    if (typeParam !== null) {
      const typeValue = Number(typeParam);
      if (!Number.isNaN(typeValue)) {
        filteredEvents = filteredEvents.filter((event) => event.eventType === typeValue);
      }
    }

    const items = paginate(filteredEvents, page, pageSize);

    return HttpResponse.json(createPaginatedResponse(items, page, pageSize, filteredEvents.length));
  }),

  http.get(`${API_PREFIX}/calendar/events/:id`, ({ params }) => {
    const event = mockEvents.find((e) => e.id === params.id);

    if (!event) {
      return HttpResponse.json(createErrorResponse('Event not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    return HttpResponse.json(createSuccessResponse<CalendarEventDetails>(event));
  }),

  http.post(`${API_PREFIX}/calendar/events`, async ({ request }) => {
    const body = (await request.json()) as CreateEventRequest;
    const eventId = `event-${Date.now()}`;

    const newEvent: CalendarEventDetails = {
      id: eventId,
      creatorId: 'user-1',
      creatorName: 'MSW User',
      title: body.title,
      description: body.description,
      startTime: body.startTime,
      endTime: body.endTime,
      eventType: body.eventType ?? EventType.Meeting,
      location: body.location,
      isAllDay: body.isAllDay ?? false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      attendees: createAttendees(eventId, body.attendeeIds),
    };

    mockEvents.push(newEvent);

    return HttpResponse.json(createSuccessResponse<CalendarEventDetails>(newEvent), { status: 201 });
  }),

  http.put(`${API_PREFIX}/calendar/events/:id`, async ({ params, request }) => {
    const body = (await request.json()) as UpdateEventRequest;
    const eventIndex = mockEvents.findIndex((event) => event.id === params.id);

    if (eventIndex === -1) {
      return HttpResponse.json(createErrorResponse('Event not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    const current = mockEvents[eventIndex];
    const updatedEvent: CalendarEventDetails = {
      ...current,
      ...body,
      eventType: body.eventType ?? current.eventType,
      isAllDay: body.isAllDay ?? current.isAllDay,
      updatedAt: new Date().toISOString(),
    };

    mockEvents[eventIndex] = updatedEvent;

    return HttpResponse.json(createSuccessResponse<CalendarEventDetails>(updatedEvent));
  }),

  http.delete(`${API_PREFIX}/calendar/events/:id`, ({ params }) => {
    const eventIndex = mockEvents.findIndex((event) => event.id === params.id);

    if (eventIndex === -1) {
      return HttpResponse.json(createErrorResponse('Event not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    mockEvents.splice(eventIndex, 1);

    return HttpResponse.json(createSuccessResponse<void>(undefined));
  }),

  // Alias: getCalendar uses /api/v1/calendar, not /calendar/events
  http.get(`${API_PREFIX}/calendar`, ({ request }) => {
    const url = new URL(request.url);
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');

    let filteredEvents = [...mockEvents];

    if (startDate) {
      filteredEvents = filteredEvents.filter((event) => new Date(event.startTime) >= new Date(startDate));
    }

    if (endDate) {
      filteredEvents = filteredEvents.filter((event) => new Date(event.endTime) <= new Date(endDate));
    }

    return HttpResponse.json(createSuccessResponse(filteredEvents));
  }),
];
