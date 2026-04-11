import { createClientApiError, unwrapApiResponse, useApiQuery } from '@/core/hooks/useApi';
import { meetingsApi } from '../api/meetings.api';
import { meetingKeys } from '../api/queryKeys';
import type { ApiError } from '@/core/types/api.types';
import type { MeetingAttendee } from '../types/meeting.types';

export const useMeetingAttendees = (meetingId?: string) => {
  return useApiQuery<MeetingAttendee[], ApiError>({
    queryKey: meetingKeys.attendees(meetingId),
    enabled: Boolean(meetingId),
    queryFn: async () => {
      if (!meetingId) throw createClientApiError('Meeting ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await meetingsApi.getMeetingAttendees(meetingId);
      return unwrapApiResponse(response, 'Failed to load attendees');
    },
  });
};
