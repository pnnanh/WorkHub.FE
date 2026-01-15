export enum EventType {
  Meeting = 0,
  Personal = 1,
  Leave = 2,
  TaskDeadline = 3,
}

export enum AttendeeResponseStatus {
  Pending = 0,
  Accepted = 1,
  Declined = 2,
  Tentative = 3,
}

export enum LeaveType {
  Annual = 0,
  Sick = 1,
  Unpaid = 2,
}

export interface EventAttendee {
  id: string;
  eventId: string;
  userId: string;
  userName?: string;
  responseStatus: AttendeeResponseStatus;
  addedAt: string;
  respondedAt?: string;
}

export interface CalendarEvent {
  id: string;
  creatorId: string;
  creatorName?: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  eventType: EventType;
  location?: string;
  isAllDay: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CalendarEventDetails extends CalendarEvent {
  attendees: EventAttendee[];
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
}

export interface CreateEventRequest {
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  eventType: EventType;
  location?: string;
  isAllDay: boolean;
  attendeeIds?: string[];
}

export interface UpdateEventRequest {
  title?: string;
  description?: string;
  startTime?: string;
  endTime?: string;
  eventType?: EventType;
  location?: string;
  isAllDay?: boolean;
}

export interface AddAttendeeRequest {
  userId: string;
}

export interface MarkLeaveRequest {
  startDate: string;
  endDate: string;
  leaveType: LeaveType;
  description?: string;
}

export interface GetCalendarParams {
  userId?: string;
  startDate: string;
  endDate: string;
}

export interface SuggestTimesParams {
  attendeeIds: string[];
  durationMinutes: number;
  startDate: string;
  endDate: string;
}
