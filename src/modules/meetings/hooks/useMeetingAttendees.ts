import { useApiQuery } from '@/core/hooks/useApi';
import { meetingsApi } from '../api/meetings.api';
import type { MeetingAttendee } from '../types/meeting.types';

export const useMeetingAttendees = (meetingId?: string) => {
  return useApiQuery<MeetingAttendee[], Error>({
    queryKey: ['meetings', meetingId, 'attendees'],
    enabled: Boolean(meetingId),
    queryFn: async () => {
      if (!meetingId) throw new Error('Meeting ID is required');
      const response = await meetingsApi.getMeetingAttendees(meetingId);
      if (!response.isSuccess || !response.value) {
        throw new Error(response.error?.message || 'Failed to load attendees');
      }
      return response.value;
    },
  });
};
