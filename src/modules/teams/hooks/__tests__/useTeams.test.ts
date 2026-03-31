import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@/test/test-utils';
import { useTeams } from '../useTeams';
import { useCreateTeam, useUpdateTeam } from '../useTeamMutations';

describe('useTeams', () => {
  it('fetches paginated teams', async () => {
    const { result } = renderHook(() => useTeams());

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.items).toBeDefined();
    expect(result.current.data!.items.length).toBeGreaterThan(0);
  });
});

describe('useCreateTeam', () => {
  it('creates a team', async () => {
    const { result } = renderHook(() => useCreateTeam());

    result.current.mutate({
      name: 'New Team',
      description: 'A test team',
      organizationId: 'org-1',
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.name).toBe('New Team');
  });
});

describe('useUpdateTeam', () => {
  it('updates a team', async () => {
    const { result } = renderHook(() => useUpdateTeam('team-1'));

    result.current.mutate({
      name: 'Updated Engineering',
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });

  it('throws error when no team ID', async () => {
    const { result } = renderHook(() => useUpdateTeam());

    result.current.mutate({ name: 'Fail' });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    }, { timeout: 5000 });
  });
});
