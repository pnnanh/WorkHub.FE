import type { GetMeetingsParams } from '../types/meeting.types';

const toNullable = (value: string | number | undefined) => value ?? null;

export const meetingKeys = {
  all: () => ['meetings'] as const,
  list: (params?: GetMeetingsParams) =>
    [
      'meetings',
      'list',
      toNullable(params?.startDate),
      toNullable(params?.endDate),
      toNullable(params?.status),
      toNullable(params?.page),
      toNullable(params?.pageSize),
    ] as const,
  detail: (meetingId?: string) => ['meetings', 'detail', meetingId ?? null] as const,
  search: (params: { query: string } & GetMeetingsParams) =>
    [
      'meetings',
      'search',
      params.query,
      toNullable(params.startDate),
      toNullable(params.endDate),
      toNullable(params.status),
      toNullable(params.page),
      toNullable(params.pageSize),
    ] as const,
  upcoming: (limit: number) => ['meetings', 'upcoming', limit] as const,
  attendees: (meetingId?: string) => ['meetings', 'attendees', meetingId ?? null] as const,
  agenda: (meetingId?: string) => ['meetings', 'agenda', meetingId ?? null] as const,
};
