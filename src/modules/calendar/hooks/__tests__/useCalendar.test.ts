import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@/test/test-utils';
import { useCalendarEvents } from '../useCalendarEvents';
import { useCalendarMutations } from '../useCalendarMutations';
import { EventType } from '../../types/calendar.types';

describe('useCalendarEvents', () => {
  it('fetches calendar events for date range', async () => {
    const { result } = renderHook(() =>
      useCalendarEvents({
        startDate: '2024-01-01',
        endDate: '2024-12-31',
      })
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toBeDefined();
  });

  it('is disabled when dates are missing', () => {
    const { result } = renderHook(() =>
      useCalendarEvents({
        startDate: '',
        endDate: '',
      })
    );

    // Query should not be fetching because enabled: false
    expect(result.current.isFetching).toBe(false);
  });
});

describe('useCalendarMutations', () => {
  it('creates an event', async () => {
    const { result } = renderHook(() => useCalendarMutations());

    result.current.createEvent.mutate({
      title: 'Team Standup',
      description: 'Daily standup',
      startTime: '2025-06-01T09:00:00Z',
      endTime: '2025-06-01T09:30:00Z',
      eventType: EventType.Meeting,
      isAllDay: false,
    });

    await waitFor(() => {
      expect(result.current.createEvent.isSuccess).toBe(true);
    });
  });

  it('updates an event', async () => {
    const { result } = renderHook(() => useCalendarMutations());

    result.current.updateEvent.mutate({
      id: 'event-1',
      data: { title: 'Updated Standup' },
    });

    await waitFor(() => {
      expect(result.current.updateEvent.isSuccess).toBe(true);
    });
  });

  it('deletes an event', async () => {
    const { result } = renderHook(() => useCalendarMutations());

    result.current.deleteEvent.mutate('event-2');

    await waitFor(() => {
      expect(result.current.deleteEvent.isSuccess).toBe(true);
    });
  });
});
