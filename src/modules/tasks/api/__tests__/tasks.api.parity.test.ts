import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  bulkCancelTasks,
  bulkDeleteTasks,
  reopenTask,
  addTaskBlocker,
  removeTaskBlocker,
} from '../tasks.api';
import { API_ENDPOINTS } from '@/config/api.config';

vi.mock('@/core/api/axios.config', () => ({
  request: vi.fn(),
}));

import { request } from '@/core/api/axios.config';

describe('tasksApi parity', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(request).mockResolvedValue({ isSuccess: true, isFailure: false, value: null, error: null });
  });

  it('uses PUT for bulkCancelTasks endpoint', async () => {
    const payload = { taskIds: ['task-1'], reason: 'outdated' };
    await bulkCancelTasks(payload);

    expect(request).toHaveBeenCalledWith({
      url: API_ENDPOINTS.tasks.bulkCancel,
      method: 'PUT',
      data: payload,
    });
  });

  it('uses POST for reopenTask endpoint', async () => {
    await reopenTask('task-1');

    expect(request).toHaveBeenCalledWith({
      url: API_ENDPOINTS.tasks.reopen('task-1'),
      method: 'POST',
    });
  });

  it('uses DELETE for bulkDeleteTasks endpoint', async () => {
    const payload = { taskIds: ['task-1', 'task-2'] };
    await bulkDeleteTasks(payload);

    expect(request).toHaveBeenCalledWith({
      url: API_ENDPOINTS.tasks.bulkDelete,
      method: 'DELETE',
      data: payload,
    });
  });

  it('uses blockers endpoints', async () => {
    await addTaskBlocker('task-1', { blockerTaskId: 'task-2' });
    await removeTaskBlocker('task-1', 'task-2');

    expect(request).toHaveBeenNthCalledWith(1, {
      url: API_ENDPOINTS.tasks.blockers('task-1'),
      method: 'POST',
      data: { blockerTaskId: 'task-2' },
    });

    expect(request).toHaveBeenNthCalledWith(2, {
      url: API_ENDPOINTS.tasks.blocker('task-1', 'task-2'),
      method: 'DELETE',
    });
  });
});
