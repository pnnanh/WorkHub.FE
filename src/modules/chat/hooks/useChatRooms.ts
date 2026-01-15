import { useApiQuery } from '@/core/hooks/useApi';
import { chatApi } from '../api/chat.api';

export const useChatRooms = () => {
  return useApiQuery({
    queryKey: ['chat', 'rooms'],
    queryFn: () => chatApi.getRooms(),
  });
};
