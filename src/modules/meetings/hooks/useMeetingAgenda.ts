import { createClientApiError, unwrapApiResponse, useApiQuery } from '@/core/hooks/useApi';
import { meetingsApi } from '../api/meetings.api';
import { meetingKeys } from '../api/queryKeys';
import type { ApiError } from '@/core/types/api.types';
import type { AgendaItem } from '../types/meeting.types';

export const useMeetingAgenda = (meetingId?: string) => {
  return useApiQuery<AgendaItem[], ApiError>({
    queryKey: meetingKeys.agenda(meetingId),
    enabled: Boolean(meetingId),
    queryFn: async () => {
      if (!meetingId) throw createClientApiError('Meeting ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await meetingsApi.getAgenda(meetingId);
      return unwrapApiResponse(response, 'Failed to load agenda');
    },
  });
};
