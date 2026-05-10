import { useApiQuery } from '@/core/hooks/useApi';
import { chatApi } from '../api/chat.api';
import { chatKeys } from '../api/queryKeys';
import type { GetMessagesParams } from '../types/chat.types';

export const useChatMessages = (roomId: string, params?: GetMessagesParams) => {
  return useApiQuery({
    queryKey: chatKeys.messages(roomId, params),
    queryFn: () => chatApi.getMessages(roomId, params),
    enabled: !!roomId,
    // Messages are delivered in real-time via SignalR; cached data is always
    // considered stale so a background refetch runs whenever the window
    // regains focus or the component mounts after being hidden.
    staleTime: 0,
  });
};

export const useThreadReplies = (roomId: string, parentMessageId: string) => {
  return useApiQuery({
    queryKey: chatKeys.threadReplies(roomId, parentMessageId),
    queryFn: () => chatApi.getThreadReplies(roomId, parentMessageId),
    enabled: !!roomId && !!parentMessageId,
    staleTime: 0,
  });
};

export const usePinnedMessages = (roomId: string) => {
  return useApiQuery({
    queryKey: chatKeys.pinnedMessages(roomId),
    queryFn: () => chatApi.getPinnedMessages(roomId),
    enabled: !!roomId,
    staleTime: 0,
  });
};
