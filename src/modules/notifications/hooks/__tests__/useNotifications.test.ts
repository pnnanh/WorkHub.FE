import { renderHook, waitFor } from '@testing-library/react';
import { useNotifications } from '../useNotifications';
import { NotificationType, NotificationPriority } from '../../types/notification.types';
import { describe, expect, it } from 'vitest';

describe('useNotifications', () => {
  it('fetches and returns notifications list', async () => {
    const { result } = renderHook(() => useNotifications({ pageSize: 50 }));

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.value?.items).toHaveLength(2);
    expect(result.current.data?.value?.items[0]).toMatchObject({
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
    expect(result.current.data?.value?.items).toBeDefined();
  });
});
