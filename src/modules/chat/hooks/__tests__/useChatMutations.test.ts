import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import type { PropsWithChildren } from 'react';
import { chatApi } from '../../api/chat.api';
import { useChatMutations } from '../useChatMutations';

vi.mock('../../api/chat.api', () => ({
  chatApi: {
    createRoom: vi.fn(),
    sendMessage: vi.fn(),
    editMessage: vi.fn(),
    deleteMessage: vi.fn(),
    reactToMessage: vi.fn(),
    addMember: vi.fn(),
    removeMember: vi.fn(),
    leaveRoom: vi.fn(),
    markRead: vi.fn(),
  },
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      // retryDelay:0 makes useApiMutation's retry:1 fire immediately instead of after ~1000ms
      mutations: { retryDelay: 0 },
      queries: { retry: false },
    },
  });
  return ({ children }: PropsWithChildren) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
};

const apiFailure = { isSuccess: false, isFailure: true, value: null, error: { code: 'General.InternalError', message: 'Server error', statusCode: 500, type: 'Error', title: 'Error' } };
const apiSuccess = <T>(value: T) => ({ isSuccess: true, isFailure: false, value, error: null });
// Chat mutations don't call ensureApiResponseSuccess, so failure mode is a network-level rejection
const networkError = new Error('Network error');

describe('useChatMutations — failure modes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('sendMessage', () => {
    it('transitions to error state when the API call fails', async () => {
      vi.mocked(chatApi.sendMessage).mockRejectedValue(networkError);

      const { result } = renderHook(() => useChatMutations(), { wrapper: createWrapper() });

      result.current.sendMessage.mutate({ roomId: 'room-1', data: { content: 'hello', type: 0 } });

      await waitFor(() => expect(result.current.sendMessage.isError).toBe(true));
      expect(result.current.sendMessage.error).toBeTruthy();
    });

    it('transitions to success state when the API call succeeds', async () => {
      vi.mocked(chatApi.sendMessage).mockResolvedValue(apiSuccess(null));

      const { result } = renderHook(() => useChatMutations(), { wrapper: createWrapper() });

      result.current.sendMessage.mutate({ roomId: 'room-1', data: { content: 'hello', type: 0 } });

      await waitFor(() => expect(result.current.sendMessage.isSuccess).toBe(true));
    });
  });

  describe('editMessage', () => {
    it('transitions to error state when editing fails', async () => {
      vi.mocked(chatApi.editMessage).mockRejectedValue(networkError);

      const { result } = renderHook(() => useChatMutations(), { wrapper: createWrapper() });

      result.current.editMessage.mutate({ messageId: 'msg-1', data: { content: 'edited' } });

      await waitFor(() => expect(result.current.editMessage.isError).toBe(true));
    });

    it('succeeds when API returns success', async () => {
      vi.mocked(chatApi.editMessage).mockResolvedValue(apiSuccess(null));

      const { result } = renderHook(() => useChatMutations(), { wrapper: createWrapper() });

      result.current.editMessage.mutate({ messageId: 'msg-1', data: { content: 'edited' } });

      await waitFor(() => expect(result.current.editMessage.isSuccess).toBe(true));
    });
  });

  describe('deleteMessage', () => {
    it('transitions to error state when delete fails', async () => {
      vi.mocked(chatApi.deleteMessage).mockRejectedValue(networkError);

      const { result } = renderHook(() => useChatMutations(), { wrapper: createWrapper() });

      result.current.deleteMessage.mutate('msg-1');

      await waitFor(() => expect(result.current.deleteMessage.isError).toBe(true));
    });

    it('succeeds when API returns success', async () => {
      vi.mocked(chatApi.deleteMessage).mockResolvedValue(apiSuccess(null));

      const { result } = renderHook(() => useChatMutations(), { wrapper: createWrapper() });

      result.current.deleteMessage.mutate('msg-1');

      await waitFor(() => expect(result.current.deleteMessage.isSuccess).toBe(true));
    });
  });

  describe('addMember', () => {
    it('transitions to error state when adding a member fails', async () => {
      vi.mocked(chatApi.addMember).mockRejectedValue(networkError);

      const { result } = renderHook(() => useChatMutations(), { wrapper: createWrapper() });

      result.current.addMember.mutate({ roomId: 'room-1', data: { userId: 'user-2' } });

      await waitFor(() => expect(result.current.addMember.isError).toBe(true));
    });
  });

  describe('leaveRoom', () => {
    it('transitions to error state when leaving a room fails', async () => {
      vi.mocked(chatApi.leaveRoom).mockRejectedValue(networkError);

      const { result } = renderHook(() => useChatMutations(), { wrapper: createWrapper() });

      result.current.leaveRoom.mutate('room-1');

      await waitFor(() => expect(result.current.leaveRoom.isError).toBe(true));
    });

    it('succeeds when API returns success', async () => {
      vi.mocked(chatApi.leaveRoom).mockResolvedValue(apiSuccess(null));

      const { result } = renderHook(() => useChatMutations(), { wrapper: createWrapper() });

      result.current.leaveRoom.mutate('room-1');

      await waitFor(() => expect(result.current.leaveRoom.isSuccess).toBe(true));
    });
  });

  describe('markRead', () => {
    it('transitions to error state when markRead fails', async () => {
      vi.mocked(chatApi.markRead).mockRejectedValue(networkError);

      const { result } = renderHook(() => useChatMutations(), { wrapper: createWrapper() });

      result.current.markRead.mutate({ roomId: 'room-1', messageId: 'msg-1' });

      await waitFor(() => expect(result.current.markRead.isError).toBe(true));
    });
  });
});
