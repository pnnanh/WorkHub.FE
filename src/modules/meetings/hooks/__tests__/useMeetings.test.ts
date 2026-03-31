import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@/test/test-utils';
import { useMeetings } from '../useMeetings';
import { useUpcomingMeetings } from '../useUpcomingMeetings';
import { useMeetingMutations } from '../useMeetingMutations';

describe('useMeetings', () => {
  it('fetches paginated meetings', async () => {
    const { result } = renderHook(() => useMeetings());

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    const data = result.current.data;
    expect(data).toBeDefined();
  });
});

describe('useUpcomingMeetings', () => {
  it('fetches upcoming meetings', async () => {
    const { result } = renderHook(() => useUpcomingMeetings(5));

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(Array.isArray(result.current.data)).toBe(true);
  });
});

describe('useMeetingMutations', () => {
  it('creates a meeting', async () => {
    const { result } = renderHook(() => useMeetingMutations());

    result.current.createMeeting.mutate({
      title: 'Test Meeting',
      description: 'A test meeting',
      startTime: '2025-06-01T10:00:00Z',
      endTime: '2025-06-01T11:00:00Z',
      location: 'Room A',
      attendeeIds: [],
    });

    await waitFor(() => {
      expect(result.current.createMeeting.isSuccess).toBe(true);
    });
  });

  it('updates a meeting', async () => {
    const { result } = renderHook(() => useMeetingMutations());

    result.current.updateMeeting.mutate({
      id: 'meeting-1',
      data: { title: 'Updated Meeting Title' },
    });

    await waitFor(() => {
      expect(result.current.updateMeeting.isSuccess).toBe(true);
    });
  });
});
