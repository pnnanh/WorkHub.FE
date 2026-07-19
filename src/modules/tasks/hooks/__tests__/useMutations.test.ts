import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import type { PropsWithChildren } from 'react';
import { useCreateTask, useUpdateTask, useDeleteTask, useChangeTaskStatus } from '../useTaskMutations';
import { TaskStatus, TaskPriority } from '../../types';

const taskApiMocks = vi.hoisted(() => ({
  createTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
  changeTaskStatus: vi.fn(),
}));

vi.mock('@/modules/tasks/api/tasks.api', () => ({
  createTask: taskApiMocks.createTask,
  updateTask: taskApiMocks.updateTask,
  deleteTask: taskApiMocks.deleteTask,
  changeTaskStatus: taskApiMocks.changeTaskStatus,
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      // retryDelay:0 makes useApiMutation's retry:1 fire immediately instead of after ~1000ms
      mutations: { retryDelay: 0 },
      queries: { retry: false },
    },
  });
  return ({ children }: PropsWithChildren) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
};

const apiFailure = {
  isSuccess: false,
  isFailure: true,
  value: null,
  error: { code: 'General.InternalError', message: 'Server error', statusCode: 500, type: 'Error', title: 'Error' },
};

const apiSuccess = <T>(value: T) => ({ isSuccess: true, isFailure: false, value, error: null });

const minimalTask = {
  id: 'task-1',
  organizationId: 'org-1',
  title: 'Test Task',
  status: TaskStatus.ToDo,
  priority: 'Medium' as const,
  creatorId: 'user-1',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('useCreateTask — failure modes', () => {
  beforeEach(() => vi.clearAllMocks());

  it('transitions to error state when task creation fails', async () => {
    taskApiMocks.createTask.mockResolvedValue(apiFailure);

    const { result } = renderHook(() => useCreateTask(), { wrapper: createWrapper() });

    result.current.mutate({
      organizationId: 'org-1',
      title: 'New Task',
      priority: TaskPriority.Medium,
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeTruthy();
  });

  it('transitions to success state when task creation succeeds', async () => {
    taskApiMocks.createTask.mockResolvedValue(apiSuccess(minimalTask));

    const { result } = renderHook(() => useCreateTask(), { wrapper: createWrapper() });

    result.current.mutate({
      organizationId: 'org-1',
      title: 'New Task',
      priority: TaskPriority.Medium,
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(minimalTask);
  });

  it('throws when API returns success false but no value', async () => {
    taskApiMocks.createTask.mockResolvedValue({ isSuccess: false, isFailure: true, value: null, error: null });

    const { result } = renderHook(() => useCreateTask(), { wrapper: createWrapper() });

    result.current.mutate({ organizationId: 'org-1', title: 'Bad Task', priority: TaskPriority.Medium });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

describe('useUpdateTask — failure modes', () => {
  beforeEach(() => vi.clearAllMocks());

  it('transitions to error state when update fails', async () => {
    taskApiMocks.updateTask.mockResolvedValue(apiFailure);

    const { result } = renderHook(() => useUpdateTask('task-1'), { wrapper: createWrapper() });

    result.current.mutate({ title: 'Updated' });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it('transitions to success state when update succeeds', async () => {
    taskApiMocks.updateTask.mockResolvedValue(apiSuccess(undefined));

    const { result } = renderHook(() => useUpdateTask('task-1'), { wrapper: createWrapper() });

    result.current.mutate({ title: 'Updated' });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
  });

  it('throws client error when called without task ID', async () => {
    const { result } = renderHook(() => useUpdateTask(undefined), { wrapper: createWrapper() });

    result.current.mutate({ title: 'Updated' });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(taskApiMocks.updateTask).not.toHaveBeenCalled();
  });
});

describe('useChangeTaskStatus — failure modes', () => {
  beforeEach(() => vi.clearAllMocks());

  it('transitions to error state when status change fails', async () => {
    taskApiMocks.changeTaskStatus.mockResolvedValue(apiFailure);

    const { result } = renderHook(() => useChangeTaskStatus('task-1'), { wrapper: createWrapper() });

    result.current.mutate({ newStatus: TaskStatus.InProgress });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it('transitions to success state when status change succeeds', async () => {
    taskApiMocks.changeTaskStatus.mockResolvedValue(apiSuccess(undefined));

    const { result } = renderHook(() => useChangeTaskStatus('task-1'), { wrapper: createWrapper() });

    result.current.mutate({ newStatus: TaskStatus.Done });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
  });

  it('throws client error when called without task ID', async () => {
    const { result } = renderHook(() => useChangeTaskStatus(undefined), { wrapper: createWrapper() });

    result.current.mutate({ newStatus: TaskStatus.Done });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(taskApiMocks.changeTaskStatus).not.toHaveBeenCalled();
  });
});

describe('useDeleteTask — failure modes', () => {
  beforeEach(() => vi.clearAllMocks());

  it('transitions to error state when delete fails', async () => {
    taskApiMocks.deleteTask.mockResolvedValue(apiFailure);

    const { result } = renderHook(() => useDeleteTask(), { wrapper: createWrapper() });

    result.current.mutate('task-1');

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it('transitions to success state when delete succeeds', async () => {
    taskApiMocks.deleteTask.mockResolvedValue(apiSuccess(undefined));

    const { result } = renderHook(() => useDeleteTask(), { wrapper: createWrapper() });

    result.current.mutate('task-1');

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
  });
});
