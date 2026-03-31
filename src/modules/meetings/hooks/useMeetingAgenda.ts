import { useApiQuery } from '@/core/hooks/useApi';
import { meetingsApi } from '../api/meetings.api';
import type { AgendaItem } from '../types/meeting.types';

export const useMeetingAgenda = (meetingId?: string) => {
  return useApiQuery<AgendaItem[], Error>({
    queryKey: ['meetings', meetingId, 'agenda'],
    enabled: Boolean(meetingId),
    queryFn: async () => {
      if (!meetingId) throw new Error('Meeting ID is required');
      const response = await meetingsApi.getAgenda(meetingId);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load agenda');
      }
      return response.value;
    },
  });
};
