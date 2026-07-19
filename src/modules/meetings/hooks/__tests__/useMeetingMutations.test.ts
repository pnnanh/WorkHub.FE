import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import type { PropsWithChildren } from 'react';
import { useMeetingMutations } from '../useMeetingMutations';
import { AttendeeResponseStatus, MeetingStatus } from '../../types/meeting.types';

const meetingsApiMocks = vi.hoisted(() => ({
  createMeeting: vi.fn(),
  updateMeeting: vi.fn(),
  rescheduleMeeting: vi.fn(),
  addAttendee: vi.fn(),
  removeAttendee: vi.fn(),
  addAgendaItem: vi.fn(),
  updateAgendaItem: vi.fn(),
  deleteAgendaItem: vi.fn(),
  startMeeting: vi.fn(),
  endMeeting: vi.fn(),
  addMinutes: vi.fn(),
  updateMinutes: vi.fn(),
  respondToMeeting: vi.fn(),
  cancelMeeting: vi.fn(),
}));

vi.mock('@/modules/meetings/api/meetings.api', () => ({
  meetingsApi: meetingsApiMocks,
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      // retryDelay:0 makes useApiMutation's retry:1 fire immediately instead of after ~1000ms
      mutations: { retryDelay: 0 },
      queries: { retry: false },
    },
  });
  return ({ children }: PropsWithChildren) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
};

const apiFailure = {
  isSuccess: false,
  isFailure: true,
  value: null,
  error: { code: 'General.InternalError', message: 'Server error', statusCode: 500, type: 'Error', title: 'Error' },
};

const apiSuccess = <T>(value: T) => ({ isSuccess: true, isFailure: false, value, error: null });

describe('useMeetingMutations — failure modes', () => {
  beforeEach(() => vi.clearAllMocks());

  describe('createMeeting', () => {
    it('transitions to error state when creation fails', async () => {
      meetingsApiMocks.createMeeting.mockResolvedValue(apiFailure);

      const { result } = renderHook(() => useMeetingMutations(), { wrapper: createWrapper() });

      result.current.createMeeting.mutate({
        title: 'Stand-up',
        startTime: '2026-04-15T09:00:00Z',
        endTime: '2026-04-15T09:30:00Z',
        attendeeIds: [],
      });

      await waitFor(() => expect(result.current.createMeeting.isError).toBe(true));
      expect(result.current.createMeeting.error).toBeTruthy();
    });

    it('transitions to success state when creation succeeds', async () => {
      const mockMeeting = {
        id: 'meeting-1',
        title: 'Stand-up',
        startTime: '2026-04-15T09:00:00Z',
        endTime: '2026-04-15T09:30:00Z',
        organizerId: 'user-1',
        status: MeetingStatus.Scheduled,
        createdAt: new Date().toISOString(),
        attendees: [],
        agendaItems: [],
        actionItems: [],
      };
      meetingsApiMocks.createMeeting.mockResolvedValue(apiSuccess(mockMeeting));

      const { result } = renderHook(() => useMeetingMutations(), { wrapper: createWrapper() });

      result.current.createMeeting.mutate({
        title: 'Stand-up',
        startTime: '2026-04-15T09:00:00Z',
        endTime: '2026-04-15T09:30:00Z',
        attendeeIds: [],
      });

      await waitFor(() => expect(result.current.createMeeting.isSuccess).toBe(true));
    });
  });

  describe('cancelMeeting', () => {
    it('transitions to error state when cancellation fails', async () => {
      meetingsApiMocks.cancelMeeting.mockResolvedValue(apiFailure);

      const { result } = renderHook(() => useMeetingMutations(), { wrapper: createWrapper() });

      result.current.cancelMeeting.mutate('meeting-1');

      await waitFor(() => expect(result.current.cancelMeeting.isError).toBe(true));
    });

    it('transitions to success state when cancellation succeeds', async () => {
      meetingsApiMocks.cancelMeeting.mockResolvedValue(
        apiSuccess({ id: 'meeting-1', status: MeetingStatus.Cancelled })
      );

      const { result } = renderHook(() => useMeetingMutations(), { wrapper: createWrapper() });

      result.current.cancelMeeting.mutate('meeting-1');

      await waitFor(() => expect(result.current.cancelMeeting.isSuccess).toBe(true));
    });
  });

  describe('startMeeting', () => {
    it('transitions to error state when starting fails', async () => {
      meetingsApiMocks.startMeeting.mockResolvedValue(apiFailure);

      const { result } = renderHook(() => useMeetingMutations(), { wrapper: createWrapper() });

      result.current.startMeeting.mutate('meeting-1');

      await waitFor(() => expect(result.current.startMeeting.isError).toBe(true));
    });

    it('transitions to success state when starting succeeds', async () => {
      meetingsApiMocks.startMeeting.mockResolvedValue(apiSuccess({ id: 'meeting-1', status: MeetingStatus.InProgress }));

      const { result } = renderHook(() => useMeetingMutations(), { wrapper: createWrapper() });

      result.current.startMeeting.mutate('meeting-1');

      await waitFor(() => expect(result.current.startMeeting.isSuccess).toBe(true));
    });
  });

  describe('endMeeting', () => {
    it('transitions to error state when ending fails', async () => {
      meetingsApiMocks.endMeeting.mockResolvedValue(apiFailure);

      const { result } = renderHook(() => useMeetingMutations(), { wrapper: createWrapper() });

      result.current.endMeeting.mutate('meeting-1');

      await waitFor(() => expect(result.current.endMeeting.isError).toBe(true));
    });
  });

  describe('addAttendee', () => {
    it('transitions to error state when adding attendee fails', async () => {
      meetingsApiMocks.addAttendee.mockResolvedValue(apiFailure);

      const { result } = renderHook(() => useMeetingMutations(), { wrapper: createWrapper() });

      result.current.addAttendee.mutate({ meetingId: 'meeting-1', data: { userId: 'user-2', isRequired: true } });

      await waitFor(() => expect(result.current.addAttendee.isError).toBe(true));
    });

    it('transitions to success state when adding attendee succeeds', async () => {
      meetingsApiMocks.addAttendee.mockResolvedValue(apiSuccess(undefined));

      const { result } = renderHook(() => useMeetingMutations(), { wrapper: createWrapper() });

      result.current.addAttendee.mutate({ meetingId: 'meeting-1', data: { userId: 'user-2', isRequired: true } });

      await waitFor(() => expect(result.current.addAttendee.isSuccess).toBe(true));
    });
  });

  describe('respondToMeeting', () => {
    it('transitions to error state when responding fails', async () => {
      meetingsApiMocks.respondToMeeting.mockResolvedValue(apiFailure);

      const { result } = renderHook(() => useMeetingMutations(), { wrapper: createWrapper() });

      result.current.respondToMeeting.mutate({ meetingId: 'meeting-1', data: { status: AttendeeResponseStatus.Accepted } });

      await waitFor(() => expect(result.current.respondToMeeting.isError).toBe(true));
    });
  });

  describe('addAgendaItem', () => {
    it('transitions to error state when adding agenda item fails', async () => {
      meetingsApiMocks.addAgendaItem.mockResolvedValue(apiFailure);

      const { result } = renderHook(() => useMeetingMutations(), { wrapper: createWrapper() });

      result.current.addAgendaItem.mutate({
        meetingId: 'meeting-1',
        data: { title: 'Topic 1', durationMinutes: 10, order: 1 },
      });

      await waitFor(() => expect(result.current.addAgendaItem.isError).toBe(true));
    });
  });
});
