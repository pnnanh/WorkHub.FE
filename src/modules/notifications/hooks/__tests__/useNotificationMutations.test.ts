import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@/test/test-utils';
import { useNotificationMutations } from '../useNotificationMutations';

describe('useNotificationMutations', () => {
  it('marks a notification as read', async () => {
    const { result } = renderHook(() => useNotificationMutations());

    result.current.markAsReadMutation.mutate('notif-1');

    await waitFor(() => {
      expect(result.current.markAsReadMutation.isSuccess).toBe(true);
    });
  });

  it('marks all notifications as read', async () => {
    const { result } = renderHook(() => useNotificationMutations());

    result.current.markAllAsReadMutation.mutate();

    await waitFor(() => {
      expect(result.current.markAllAsReadMutation.isSuccess).toBe(true);
    });
  });

  it('marks multiple notifications as read', async () => {
    const { result } = renderHook(() => useNotificationMutations());

    result.current.markMultipleAsReadMutation.mutate({
      notificationIds: ['notif-1', 'notif-2'],
    });

    await waitFor(() => {
      expect(result.current.markMultipleAsReadMutation.isSuccess).toBe(true);
    });
  });

  it('deletes a notification', async () => {
    const { result } = renderHook(() => useNotificationMutations());

    result.current.deleteNotificationMutation.mutate('notif-1');

    await waitFor(() => {
      expect(result.current.deleteNotificationMutation.isSuccess).toBe(true);
    });
  });

  it('clears all notifications', async () => {
    const { result } = renderHook(() => useNotificationMutations());

    result.current.clearAllMutation.mutate();

    await waitFor(() => {
      expect(result.current.clearAllMutation.isSuccess).toBe(true);
    });
  });
});
