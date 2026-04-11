import { useApiQuery } from '@/core/hooks/useApi';
import { meetingsApi } from '../api/meetings.api';
import { meetingKeys } from '../api/queryKeys';

export const useMeeting = (id: string) => {
  return useApiQuery({
    queryKey: meetingKeys.detail(id),
    queryFn: () => meetingsApi.getMeeting(id),
    enabled: !!id,
  });
};
