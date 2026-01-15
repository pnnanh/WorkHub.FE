import { useApiQuery } from '@/core/hooks/useApi';
import { chatApi } from '../api/chat.api';
import type { GetMessagesParams } from '../types/chat.types';

export const useChatMessages = (roomId: string, params?: GetMessagesParams) => {
  return useApiQuery({
    queryKey: ['chat', 'messages', roomId, params],
    queryFn: () => chatApi.getMessages(roomId, params),
    enabled: !!roomId,
  });
};
