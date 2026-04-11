import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { createMutationState, createQueryResult } from '@/test/builders/integration';
import { TaskPriority, TaskStatus, type TaskDetails } from '../../types';
import * as taskHooks from '../../hooks';
import * as taskMutationHooks from '../../hooks/useTaskMutations';
import TaskDetailPage from '../TaskDetailPage';

const mockNavigate = vi.fn();

const duplicateMutate = vi.fn(async () => ({ id: 'task-2' }));
const addReminderMutate = vi.fn(async () => undefined);

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ id: 'task-1' }),
  };
});

const renderPage = () => {
  return render(
    <BrowserRouter>
      <TaskDetailPage />
    </BrowserRouter>
  );
};

describe('TaskDetailPage Integration', () => {
  const taskDetails: TaskDetails = {
    id: 'task-1',
    organizationId: 'org-1',
    title: 'Refactor task detail page',
    description: 'Move page orchestration into hooks',
    status: TaskStatus.InProgress,
    priority: TaskPriority.High,
    creatorId: 'user-1',
    creatorName: 'Owner User',
    assigneeId: 'user-2',
    assigneeName: 'Assigned User',
    dueDate: '2026-04-20T10:00:00.000Z',
    createdAt: '2026-04-11T08:00:00.000Z',
    comments: [],
    checklistItems: [],
    attachments: [],
  };

  beforeEach(() => {
    vi.clearAllMocks();

    vi.spyOn(taskHooks, 'useTask').mockReturnValue({
      ...createQueryResult({ data: taskDetails }),
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof taskHooks.useTask>);

    vi.spyOn(taskHooks, 'useTaskHistory').mockReturnValue(
      createQueryResult({ data: [] }) as unknown as ReturnType<typeof taskHooks.useTaskHistory>
    );

    vi.spyOn(taskHooks, 'useTaskAttachments').mockReturnValue({
      ...createQueryResult({ data: [] }),
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof taskHooks.useTaskAttachments>);

    vi.spyOn(taskMutationHooks, 'useAddComment').mockReturnValue(
      createMutationState() as ReturnType<typeof taskMutationHooks.useAddComment>
    );
    vi.spyOn(taskMutationHooks, 'useUpdateComment').mockReturnValue(
      createMutationState() as ReturnType<typeof taskMutationHooks.useUpdateComment>
    );
    vi.spyOn(taskMutationHooks, 'useDeleteComment').mockReturnValue(
      createMutationState() as ReturnType<typeof taskMutationHooks.useDeleteComment>
    );
    vi.spyOn(taskMutationHooks, 'useChangeTaskStatus').mockReturnValue(
      createMutationState() as ReturnType<typeof taskMutationHooks.useChangeTaskStatus>
    );
    vi.spyOn(taskMutationHooks, 'useAddChecklistItem').mockReturnValue(
      createMutationState() as ReturnType<typeof taskMutationHooks.useAddChecklistItem>
    );
    vi.spyOn(taskMutationHooks, 'useToggleChecklistItem').mockReturnValue(
      createMutationState() as ReturnType<typeof taskMutationHooks.useToggleChecklistItem>
    );
    vi.spyOn(taskMutationHooks, 'useAddReminder').mockReturnValue(
      createMutationState({ mutateAsync: addReminderMutate }) as ReturnType<typeof taskMutationHooks.useAddReminder>
    );
    vi.spyOn(taskMutationHooks, 'useAddTaskAttachment').mockReturnValue(
      createMutationState() as ReturnType<typeof taskMutationHooks.useAddTaskAttachment>
    );
    vi.spyOn(taskMutationHooks, 'useDuplicateTask').mockReturnValue(
      createMutationState({ mutateAsync: duplicateMutate }) as ReturnType<typeof taskMutationHooks.useDuplicateTask>
    );
  });

  it('renders task summary and detail sections', () => {
    renderPage();

    expect(screen.getByText('Refactor task detail page')).toBeInTheDocument();
    expect(screen.getByText('Move page orchestration into hooks')).toBeInTheDocument();
    expect(screen.getAllByText('attachments.title').length).toBeGreaterThan(0);
    expect(screen.getByText('pages.detail.history')).toBeInTheDocument();
  });

  it('duplicates task and navigates to new task detail', async () => {
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: 'pages.detail.duplicate' }));

    await waitFor(() => {
      expect(duplicateMutate).toHaveBeenCalledWith('task-1');
      expect(mockNavigate).toHaveBeenCalledWith('/tasks/task-2');
    });
  });

  it('sets reminder when user fills reminder date and saves', async () => {
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: 'pages.detail.setReminder' }));

    const reminderInput = document.querySelector('input[type="datetime-local"]') as HTMLInputElement;
    fireEvent.change(reminderInput, { target: { value: '2026-04-30T10:30' } });
    fireEvent.click(screen.getByRole('button', { name: 'pages.detail.save' }));

    await waitFor(() => {
      expect(addReminderMutate).toHaveBeenCalledTimes(1);
      expect(addReminderMutate).toHaveBeenCalledWith(
        expect.objectContaining({ reminderAt: expect.stringContaining('2026-04-30') })
      );
    });
  });
});
