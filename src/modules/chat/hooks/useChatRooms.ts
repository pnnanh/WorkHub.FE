import { useApiQuery } from '@/core/hooks/useApi';
import { chatApi } from '../api/chat.api';
import { chatKeys } from '../api/queryKeys';

export const useChatRooms = () => {
  return useApiQuery({
    queryKey: chatKeys.rooms(),
    queryFn: () => chatApi.getRooms(),
  });
};
