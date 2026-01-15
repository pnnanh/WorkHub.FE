import { useApiQuery } from '@/core/hooks/useApi';
import { meetingsApi } from '../api/meetings.api';
import type { GetMeetingsParams } from '../types/meeting.types';

export const useMeetings = (params?: GetMeetingsParams) => {
  return useApiQuery({
    queryKey: ['meetings', 'list', params],
    queryFn: () => meetingsApi.listMeetings(params),
  });
};
