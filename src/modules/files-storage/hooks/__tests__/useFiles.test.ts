import { renderHook, waitFor } from '@testing-library/react';
import { useFiles } from '../useFiles';
import { FileType, FileVisibility } from '../../types/file.types';
import { describe, expect, it } from 'vitest';

describe('useFiles', () => {
  it('fetches and returns paginated files list', async () => {
    const { result } = renderHook(() => useFiles({ pageSize: 50 }));

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.value?.items).toHaveLength(2);
    expect(result.current.data?.value?.items[0]).toMatchObject({
      id: 'file-1',
      fileName: 'document.pdf',
      fileType: FileType.Document,
      visibility: FileVisibility.Team,
    });
  });

  it('handles empty results gracefully', async () => {
    const { result } = renderHook(() => useFiles({ pageSize: 10 }));

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.value?.items).toBeDefined();
    expect(Array.isArray(result.current.data?.value?.items)).toBe(true);
  });
});
