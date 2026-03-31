import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@/test/test-utils';
import { useOrganizations } from '../useOrganizations';
import { useCreateOrganization, useUpdateOrganization } from '../useOrganizationMutations';

describe('useOrganizations', () => {
  it('fetches paginated organizations', async () => {
    const { result } = renderHook(() => useOrganizations());

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.items).toBeDefined();
    expect(result.current.data!.items.length).toBeGreaterThan(0);
  });
});

describe('useCreateOrganization', () => {
  it('creates an organization', async () => {
    const { result } = renderHook(() => useCreateOrganization());

    result.current.mutate({
      name: 'New Organization',
      description: 'A test org',
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.name).toBe('New Organization');
  });
});

describe('useUpdateOrganization', () => {
  it('updates an organization', async () => {
    const { result } = renderHook(() => useUpdateOrganization('org-1'));

    result.current.mutate({
      name: 'Updated Acme',
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });

  it('throws error when no org ID', async () => {
    const { result } = renderHook(() => useUpdateOrganization());

    result.current.mutate({ name: 'Fail' });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    }, { timeout: 5000 });
  });
});
