import { renderHook, waitFor } from '@/test/test-utils';
import { act } from '@testing-library/react';
import { useFileUpload } from '../useFileUpload';
import { FileVisibility } from '../../types/file.types';
import { describe, expect, it } from 'vitest';

describe('useFileUpload', () => {
  it('uploads a file and tracks progress', async () => {
    const { result } = renderHook(() => useFileUpload());

    expect(result.current.isUploading).toBe(false);
    expect(result.current.uploadProgress).toBe(0);

    const mockFile = new File(['test content'], 'test.pdf', { type: 'application/pdf' });

    await act(async () => {
      await result.current.uploadAsync({
        file: mockFile,
        visibility: FileVisibility.Team,
        description: 'Test upload',
      });
    });

    await waitFor(() => {
      expect(result.current.uploadProgress).toBe(100);
    });

    expect(result.current.isUploading).toBe(false);
  });

  it('handles upload errors gracefully', async () => {
    const { result } = renderHook(() => useFileUpload());

    const mockFile = new File([''], 'empty.pdf', { type: 'application/pdf' });

    await act(async () => {
      await result.current.uploadAsync({
        file: mockFile,
      });
    });

    await waitFor(() => {
      expect(result.current.isUploading).toBe(false);
    });
  });
});
