import { describe, it, expect } from 'vitest';
import { renderHook } from '@/test/test-utils';
import { useTaskStatistics } from '../useTaskStatistics';

describe('useTaskStatistics', () => {
  it('is disabled when enabled=false', () => {
    const { result } = renderHook(() => useTaskStatistics(undefined, undefined, false));
    // Should not fetch when disabled
    expect(result.current.isFetching).toBe(false);
  });
});
