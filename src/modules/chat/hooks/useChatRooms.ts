import { useApiQuery } from '@/core/hooks/useApi';
import { chatApi } from '../api/chat.api';
import { chatKeys } from '../api/queryKeys';

export const useChatRooms = () => {
  return useApiQuery({
    queryKey: chatKeys.rooms(),
    queryFn: () => chatApi.getRooms(),
    // Room list changes when new rooms are created/left via real-time events.
    staleTime: 0,
  });
};
