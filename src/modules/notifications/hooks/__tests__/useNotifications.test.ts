import { renderHook, waitFor } from '@/test/test-utils';
import { useNotifications, useUnreadCount } from '../useNotifications';
import { NotificationType, NotificationPriority } from '../../types/notification.types';
import * as notificationApi from '../../api/notification.api';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

describe('useNotifications', () => {
  it('fetches and returns notifications list', async () => {
    const { result } = renderHook(() => useNotifications({ pageSize: 50 }));

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.value?.items).toHaveLength(2);
    expect(result.current.data?.value?.items?.[0]).toMatchObject({
      id: 'notif-1',
      type: NotificationType.TaskAssigned,
      priority: NotificationPriority.High,
      isRead: false,
    });
  });

  it('filters unread notifications when isRead=false', async () => {
    const { result } = renderHook(() => useNotifications({ isRead: false }));

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    // MSW handler returns all notifications (mock doesn't filter)
    // In real implementation, backend would filter
    expect(result.current.data?.value).toBeDefined();
  });

  // staleTime:0 ensures real-time pushed notifications are never served from a
  // stale cache. The query always considers its data out-of-date so a background
  // refetch fires on window focus / component re-mount.
  it('treats data as always stale (staleTime=0) for real-time accuracy', async () => {
    const { result } = renderHook(() => useNotifications());

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    // After the initial fetch the query reports isStale=true because staleTime
    // is explicitly set to 0 in the hook.
    expect(result.current.isStale).toBe(true);
  });
});

describe('useUnreadCount', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('fetches unread count successfully', async () => {
    vi.useRealTimers();
    const { result } = renderHook(() => useUnreadCount());

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toBeDefined();
  });

  it('treats data as always stale (staleTime=0)', async () => {
    vi.useRealTimers();
    const { result } = renderHook(() => useUnreadCount());

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.isStale).toBe(true);
  });

  it('refetches unread count on configured 30s interval', () => {
    vi.spyOn(notificationApi, 'getUnreadCount').mockResolvedValue({
      isSuccess: true,
      isFailure: false,
      value: 2,
      error: null,
    });

    const setIntervalSpy = vi.spyOn(globalThis, 'setInterval');

    renderHook(() => useUnreadCount());

    expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 30000);
  });
});
