import { describe, expect, it, vi, beforeEach } from 'vitest';
import { chatApi } from '../chat.api';
import { API_ENDPOINTS } from '@/config/api.config';

vi.mock('@/core/api/axios.config', () => ({
  request: vi.fn(),
}));

import { request } from '@/core/api/axios.config';

describe('chatApi parity', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(request).mockResolvedValue({ isSuccess: true, isFailure: false, value: null, error: null });
  });

  it('uses POST for markRead endpoint', async () => {
    await chatApi.markRead('room-1', 'msg-1');

    expect(request).toHaveBeenCalledWith({
      url: API_ENDPOINTS.chat.markRead('room-1'),
      method: 'POST',
      data: { lastReadMessageId: 'msg-1' },
    });
  });
});
