import { useApiQuery } from '@/core/hooks/useApi';
import { meetingsApi } from '../api/meetings.api';

export const useMeeting = (id: string) => {
  return useApiQuery({
    queryKey: ['meetings', id],
    queryFn: () => meetingsApi.getMeeting(id),
    enabled: !!id,
  });
};
