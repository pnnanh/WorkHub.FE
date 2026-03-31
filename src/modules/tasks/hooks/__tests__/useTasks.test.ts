import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@/test/test-utils';
import { useTasks } from '../useTasks';

describe('useTasks', () => {
  it('fetches and returns paginated tasks', async () => {
    const { result } = renderHook(() => useTasks({}));

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toBeDefined();
  });
});
