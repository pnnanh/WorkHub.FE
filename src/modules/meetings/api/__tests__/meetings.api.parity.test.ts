import { describe, expect, it, vi, beforeEach } from 'vitest';
import { meetingsApi } from '../meetings.api';
import { API_ENDPOINTS } from '@/config/api.config';

vi.mock('@/core/api/axios.config', () => ({
  request: vi.fn(),
}));

import { request } from '@/core/api/axios.config';

describe('meetingsApi parity', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(request).mockResolvedValue({ isSuccess: true, isFailure: false, value: null, error: null });
  });

  it('uses POST for cancelMeeting endpoint', async () => {
    await meetingsApi.cancelMeeting('meeting-1');

    expect(request).toHaveBeenCalledWith({
      url: API_ENDPOINTS.meetings.cancel('meeting-1'),
      method: 'POST',
    });
  });
});
