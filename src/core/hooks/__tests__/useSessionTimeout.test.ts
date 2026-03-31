import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

// Mock useAuth before importing the hook
const mockLogout = vi.fn();
vi.mock('@/core/hooks/useAuth', () => ({
  useAuth: () => ({
    isAuthenticated: true,
    logout: mockLogout,
  }),
}));

vi.mock('@/config/app.config', () => ({
  APP_CONFIG: {
    SESSION_TIMEOUT: 5000, // 5 seconds for fast tests
  },
}));

import { useSessionTimeout } from '../useSessionTimeout';

describe('useSessionTimeout', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockLogout.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('calls logout after timeout period of inactivity', () => {
    renderHook(() => useSessionTimeout());

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(mockLogout).toHaveBeenCalledTimes(1);
  });

  it('resets timer on user activity', () => {
    renderHook(() => useSessionTimeout());

    // Advance 4 seconds (just before timeout)
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(mockLogout).not.toHaveBeenCalled();

    // Trigger activity
    act(() => {
      window.dispatchEvent(new Event('mousedown'));
    });

    // Advance another 4 seconds — should not have timed out because timer was reset
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(mockLogout).not.toHaveBeenCalled();

    // Advance remaining 1 second to reach full timeout from last activity
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(mockLogout).toHaveBeenCalledTimes(1);
  });

  it('resets timer on keydown event', () => {
    renderHook(() => useSessionTimeout());

    act(() => {
      vi.advanceTimersByTime(4000);
    });

    act(() => {
      window.dispatchEvent(new Event('keydown'));
    });

    act(() => {
      vi.advanceTimersByTime(4999);
    });
    expect(mockLogout).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(mockLogout).toHaveBeenCalledTimes(1);
  });

  it('cleans up event listeners on unmount', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    const { unmount } = renderHook(() => useSessionTimeout());

    unmount();

    const removedEvents = removeSpy.mock.calls.map((call) => call[0]);
    expect(removedEvents).toContain('mousedown');
    expect(removedEvents).toContain('keydown');
    expect(removedEvents).toContain('touchstart');
    expect(removedEvents).toContain('scroll');

    removeSpy.mockRestore();
  });
});
