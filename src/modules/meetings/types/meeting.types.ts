export enum MeetingStatus {
  Scheduled = 0,
  InProgress = 1,
  Completed = 2,
  Cancelled = 3,
}

export enum ActionItemStatus {
  Open = 0,
  InProgress = 1,
  Completed = 2,
}

export enum AttendeeResponseStatus {
  Pending = 0,
  Accepted = 1,
  Declined = 2,
  Tentative = 3,
}

export interface MeetingAttendee {
  id: string;
  meetingId: string;
  userId: string;
  userName?: string;
  isRequired: boolean;
  responseStatus: AttendeeResponseStatus;
  joinedAt?: string;
  leftAt?: string;
}

export interface AgendaItem {
  id: string;
  meetingId: string;
  title: string;
  description?: string;
  durationMinutes: number;
  order: number;
}

export interface ActionItem {
  id: string;
  meetingId: string;
  description: string;
  assignedToId?: string;
  assignedToName?: string;
  dueDate?: string;
  status: ActionItemStatus;
  completedAt?: string;
}

export interface Meeting {
  id: string;
  organizerId: string;
  organizerName?: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  actualStartTime?: string;
  actualEndTime?: string;
  status: MeetingStatus;
  location?: string;
  meetingUrl?: string;
  minutes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface MeetingDetails extends Meeting {
  attendees: MeetingAttendee[];
  agendaItems: AgendaItem[];
  actionItems: ActionItem[];
}

export interface CreateMeetingRequest {
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  location?: string;
  meetingUrl?: string;
  attendeeIds: string[];
  requiredAttendeeIds?: string[];
}

export interface RescheduleMeetingRequest {
  startTime: string;
  endTime: string;
}

export interface AddAttendeeRequest {
  userId: string;
  isRequired?: boolean;
}

export interface AddAgendaItemRequest {
  title: string;
  description?: string;
  durationMinutes: number;
  order: number;
}

export interface AddMinutesRequest {
  minutes: string;
  actionItems?: {
    description: string;
    assignedToId?: string;
    dueDate?: string;
  }[];
}

export interface RespondMeetingRequest {
  status: AttendeeResponseStatus;
}

export interface GetMeetingsParams {
  startDate?: string;
  endDate?: string;
  status?: MeetingStatus;
  page?: number;
  pageSize?: number;
}
