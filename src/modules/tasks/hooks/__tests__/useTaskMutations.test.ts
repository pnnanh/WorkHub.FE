import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@/test/test-utils';
import { useCreateTask, useUpdateTask, useAssignTask } from '../useTaskMutations';
import { TaskPriority } from '../../types/task.types';

describe('useTaskMutations', () => {
  describe('useCreateTask', () => {
    it('creates a task successfully', async () => {
      const { result } = renderHook(() => useCreateTask());

      result.current.mutate({
        title: 'New Test Task',
        description: 'A test task description',
        organizationId: 'org-1',
        teamId: 'team-1',
        priority: TaskPriority.High,
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.title).toBe('New Test Task');
    });
  });

  describe('useUpdateTask', () => {
    it('updates a task successfully', async () => {
      const { result } = renderHook(() => useUpdateTask('task-1'));

      result.current.mutate({
        title: 'Updated Task Title',
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });
    });

    it('throws error when no task ID provided', async () => {
      const { result } = renderHook(() => useUpdateTask());

      result.current.mutate({ title: 'Updated' });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      }, { timeout: 5000 });
    });
  });

  describe('useAssignTask', () => {
    it('assigns a task to a user', async () => {
      const { result } = renderHook(() => useAssignTask('task-1'));

      result.current.mutate({
        assigneeId: 'user-2',
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });
    });
  });
});
