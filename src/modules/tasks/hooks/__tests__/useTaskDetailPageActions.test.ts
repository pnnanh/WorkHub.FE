/**
 * Tests for useTaskDetailPageActions
 *
 * This hook coordinates all task detail mutations (comments, status, checklists,
 * reminders, attachments, duplicate). It is the primary business-logic orchestrator
 * for the TaskDetailPage and must be tested independently of the page.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@/test/test-utils';
import { act } from '@testing-library/react';

// Mock external file-storage API (tested separately)
vi.mock('@/modules/files-storage/api', () => ({
  uploadFile: vi.fn(),
  downloadFile: vi.fn(),
  deleteFile: vi.fn(),
}));

// Mock DOM APIs used by handleDownloadAttachment
const appendChildSpy = vi.spyOn(document.body, 'appendChild').mockImplementation((node) => node);
vi.spyOn(document.body, 'removeChild');
const createObjectURLSpy = vi.fn().mockReturnValue('blob:mock-url');
const revokeObjectURLSpy = vi.fn();
Object.defineProperty(URL, 'createObjectURL', { value: createObjectURLSpy, writable: true });
Object.defineProperty(URL, 'revokeObjectURL', { value: revokeObjectURLSpy, writable: true });

// Mock all task mutation hooks — MSW coverage for these is in useTaskMutations.test.ts
const mutationHookMocks = vi.hoisted(() => ({
  useAddComment: vi.fn(),
  useUpdateComment: vi.fn(),
  useDeleteComment: vi.fn(),
  useChangeTaskStatus: vi.fn(),
  useAddChecklistItem: vi.fn(),
  useToggleChecklistItem: vi.fn(),
  useAddReminder: vi.fn(),
  useAddTaskAttachment: vi.fn(),
  useDuplicateTask: vi.fn(),
}));

vi.mock('@/modules/tasks/hooks/useTaskMutations', () => ({
  useAddComment: mutationHookMocks.useAddComment,
  useUpdateComment: mutationHookMocks.useUpdateComment,
  useDeleteComment: mutationHookMocks.useDeleteComment,
  useChangeTaskStatus: mutationHookMocks.useChangeTaskStatus,
  useAddChecklistItem: mutationHookMocks.useAddChecklistItem,
  useToggleChecklistItem: mutationHookMocks.useToggleChecklistItem,
  useAddReminder: mutationHookMocks.useAddReminder,
  useAddTaskAttachment: mutationHookMocks.useAddTaskAttachment,
  useDuplicateTask: mutationHookMocks.useDuplicateTask,
}));

import * as mutations from '@/modules/tasks/hooks';
import * as fileApi from '@/modules/files-storage/api';
import { useTaskDetailPageActions } from '../useTaskDetailPageActions';
import { TaskStatus } from '../../types';
import type { TaskAttachment } from '../../types';

type MutationImpl = ReturnType<typeof vi.fn>;

const makeMutateAsync = (impl: MutationImpl = vi.fn().mockResolvedValue(undefined)) =>
  ({ mutateAsync: impl, isPending: false }) as unknown as ReturnType<typeof mutations.useAddComment>;

const buildAttachment = (overrides: Partial<TaskAttachment> = {}): TaskAttachment => {
  const base: TaskAttachment = {
    id: 'att-1',
    taskId: 'task-1',
    fileId: 'file-1',
    fileName: 'report.pdf',
    fileSize: 1024,
    contentType: 'application/pdf',
    uploadedAt: new Date().toISOString(),
    uploadedById: 'user-1',
  };

  return {
    ...base,
    ...overrides,
    taskId: overrides.taskId ?? base.taskId,
  };
};

const setupMutationMocks = (overrides: Partial<{
  addComment: MutationImpl;
  updateComment: MutationImpl;
  deleteComment: MutationImpl;
  changeStatus: MutationImpl;
  addChecklistItem: MutationImpl;
  toggleChecklistItem: MutationImpl;
  addReminder: MutationImpl;
  addAttachment: MutationImpl;
  duplicate: MutationImpl;
}> = {}) => {
  mutationHookMocks.useAddComment.mockReturnValue(
    makeMutateAsync(overrides.addComment ?? vi.fn().mockResolvedValue(undefined))
  );
  mutationHookMocks.useUpdateComment.mockReturnValue(
    makeMutateAsync(overrides.updateComment ?? vi.fn().mockResolvedValue(undefined))
  );
  mutationHookMocks.useDeleteComment.mockReturnValue(
    makeMutateAsync(overrides.deleteComment ?? vi.fn().mockResolvedValue(undefined))
  );
  mutationHookMocks.useChangeTaskStatus.mockReturnValue(
    makeMutateAsync(overrides.changeStatus ?? vi.fn().mockResolvedValue(undefined))
  );
  mutationHookMocks.useAddChecklistItem.mockReturnValue(
    makeMutateAsync(overrides.addChecklistItem ?? vi.fn().mockResolvedValue(undefined))
  );
  mutationHookMocks.useToggleChecklistItem.mockReturnValue(
    makeMutateAsync(overrides.toggleChecklistItem ?? vi.fn().mockResolvedValue(undefined))
  );
  mutationHookMocks.useAddReminder.mockReturnValue(
    makeMutateAsync(overrides.addReminder ?? vi.fn().mockResolvedValue(undefined))
  );
  mutationHookMocks.useAddTaskAttachment.mockReturnValue(
    makeMutateAsync(overrides.addAttachment ?? vi.fn().mockResolvedValue(undefined))
  );
  mutationHookMocks.useDuplicateTask.mockReturnValue(
    makeMutateAsync(overrides.duplicate ?? vi.fn().mockResolvedValue({ id: 'task-99' }))
  );
};

const defaultParams = {
  taskId: 'task-1',
  entityTaskId: 'entity-task-1',
  attachments: [buildAttachment()],
  navigateToTask: vi.fn(),
};

describe('useTaskDetailPageActions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setupMutationMocks();
  });

  // ─── Comment handlers ────────────────────────────────────────────────────

  describe('handleAddComment', () => {
    it('calls addComment mutation with content', async () => {
      const addCommentFn = vi.fn().mockResolvedValue(undefined);
      setupMutationMocks({ addComment: addCommentFn });

      const { result } = renderHook(() => useTaskDetailPageActions(defaultParams));

      await act(async () => {
        await result.current.handleAddComment('Great progress!');
      });

      expect(addCommentFn).toHaveBeenCalledWith({ content: 'Great progress!' });
    });
  });

  describe('handleUpdateComment', () => {
    it('calls updateComment with commentId and new content', async () => {
      const updateCommentFn = vi.fn().mockResolvedValue(undefined);
      setupMutationMocks({ updateComment: updateCommentFn });

      const { result } = renderHook(() => useTaskDetailPageActions(defaultParams));

      await act(async () => {
        await result.current.handleUpdateComment('comment-42', 'Revised comment');
      });

      expect(updateCommentFn).toHaveBeenCalledWith({
        commentId: 'comment-42',
        payload: { content: 'Revised comment' },
      });
    });
  });

  describe('handleDeleteComment', () => {
    it('calls deleteComment with commentId', async () => {
      const deleteCommentFn = vi.fn().mockResolvedValue(undefined);
      setupMutationMocks({ deleteComment: deleteCommentFn });

      const { result } = renderHook(() => useTaskDetailPageActions(defaultParams));

      await act(async () => {
        await result.current.handleDeleteComment('comment-7');
      });

      expect(deleteCommentFn).toHaveBeenCalledWith('comment-7');
    });
  });

  // ─── Status Handler ──────────────────────────────────────────────────────

  describe('handleStatusChange', () => {
    it('passes newStatus to changeStatus mutation', async () => {
      const changeStatusFn = vi.fn().mockResolvedValue(undefined);
      setupMutationMocks({ changeStatus: changeStatusFn });

      const { result } = renderHook(() => useTaskDetailPageActions(defaultParams));

      await act(async () => {
        await result.current.handleStatusChange(TaskStatus.Done);
      });

      expect(changeStatusFn).toHaveBeenCalledWith({ newStatus: TaskStatus.Done });
    });
  });

  // ─── Checklist handlers ──────────────────────────────────────────────────

  describe('handleAddChecklist', () => {
    it('calls addChecklistItem with description', async () => {
      const addChecklistFn = vi.fn().mockResolvedValue(undefined);
      setupMutationMocks({ addChecklistItem: addChecklistFn });

      const { result } = renderHook(() => useTaskDetailPageActions(defaultParams));

      await act(async () => {
        await result.current.handleAddChecklist('Write unit tests');
      });

      expect(addChecklistFn).toHaveBeenCalledWith({ description: 'Write unit tests' });
    });
  });

  describe('handleToggleChecklist', () => {
    it('calls toggleChecklistItem with itemId', async () => {
      const toggleFn = vi.fn().mockResolvedValue(undefined);
      setupMutationMocks({ toggleChecklistItem: toggleFn });

      const { result } = renderHook(() => useTaskDetailPageActions(defaultParams));

      await act(async () => {
        await result.current.handleToggleChecklist('item-3');
      });

      expect(toggleFn).toHaveBeenCalledWith('item-3');
    });
  });

  // ─── Reminder handlers ───────────────────────────────────────────────────

  describe('handleSetReminder', () => {
    it('does nothing when reminderDate is empty', async () => {
      const addReminderFn = vi.fn().mockResolvedValue(undefined);
      setupMutationMocks({ addReminder: addReminderFn });

      const { result } = renderHook(() => useTaskDetailPageActions(defaultParams));

      await act(async () => {
        await result.current.handleSetReminder();
      });

      expect(addReminderFn).not.toHaveBeenCalled();
    });

    it('calls addReminder and resets state when reminderDate is set', async () => {
      const addReminderFn = vi.fn().mockResolvedValue(undefined);
      setupMutationMocks({ addReminder: addReminderFn });

      const { result } = renderHook(() => useTaskDetailPageActions(defaultParams));

      act(() => {
        result.current.setReminderDate('2026-12-01');
        result.current.setIsSettingReminder(true);
      });

      await act(async () => {
        await result.current.handleSetReminder();
      });

      expect(addReminderFn).toHaveBeenCalledWith({
        reminderAt: new Date('2026-12-01').toISOString(),
      });
      // UI state should be reset
      expect(result.current.reminderDate).toBe('');
      expect(result.current.isSettingReminder).toBe(false);
    });
  });

  describe('handleCancelReminder', () => {
    it('resets reminder state without calling mutation', () => {
      const addReminderFn = vi.fn();
      setupMutationMocks({ addReminder: addReminderFn });

      const { result } = renderHook(() => useTaskDetailPageActions(defaultParams));

      act(() => {
        result.current.setReminderDate('2026-12-01');
        result.current.setIsSettingReminder(true);
      });

      act(() => {
        result.current.handleCancelReminder();
      });

      expect(result.current.reminderDate).toBe('');
      expect(result.current.isSettingReminder).toBe(false);
      expect(addReminderFn).not.toHaveBeenCalled();
    });
  });

  // ─── Duplicate handler ───────────────────────────────────────────────────

  describe('handleDuplicate', () => {
    it('navigates to the new task after duplication', async () => {
      const duplicateFn = vi.fn().mockResolvedValue({ id: 'task-99' });
      const navigateFn = vi.fn();
      setupMutationMocks({ duplicate: duplicateFn });

      const { result } = renderHook(() =>
        useTaskDetailPageActions({ ...defaultParams, navigateToTask: navigateFn })
      );

      await act(async () => {
        await result.current.handleDuplicate();
      });

      expect(duplicateFn).toHaveBeenCalledWith('task-1');
      expect(navigateFn).toHaveBeenCalledWith('task-99');
    });

    it('does nothing when taskId is undefined', async () => {
      const duplicateFn = vi.fn();
      setupMutationMocks({ duplicate: duplicateFn });

      const { result } = renderHook(() =>
        useTaskDetailPageActions({ ...defaultParams, taskId: undefined })
      );

      await act(async () => {
        await result.current.handleDuplicate();
      });

      expect(duplicateFn).not.toHaveBeenCalled();
    });
  });

  // ─── Attachment handlers ─────────────────────────────────────────────────

  describe('handleUploadAttachment', () => {
    it('uploads file then links attachment to task', async () => {
      const addAttachmentFn = vi.fn().mockResolvedValue(undefined);
      setupMutationMocks({ addAttachment: addAttachmentFn });

      vi.mocked(fileApi.uploadFile).mockResolvedValue({
        isSuccess: true,
        isFailure: false,
        error: null,
        value: { fileId: 'file-abc', fileName: 'test.pdf', fileSize: 512 },
      });

      const file = new File(['content'], 'test.pdf', { type: 'application/pdf' });
      const { result } = renderHook(() => useTaskDetailPageActions(defaultParams));

      await act(async () => {
        await result.current.handleUploadAttachment(file);
      });

      expect(fileApi.uploadFile).toHaveBeenCalledWith(expect.objectContaining({
        file,
        entityType: 'Task',
        entityId: 'entity-task-1',
      }));
      expect(addAttachmentFn).toHaveBeenCalledWith({ fileId: 'file-abc' });
    });

    it('throws when upload fails', async () => {
      vi.mocked(fileApi.uploadFile).mockResolvedValue({
        isSuccess: false,
        isFailure: true,
        error: { code: undefined, type: 'Error', title: 'Error', message: 'Upload failed', statusCode: 500 },
        value: null,
      });

      const file = new File(['x'], 'fail.pdf', { type: 'application/pdf' });
      const { result } = renderHook(() => useTaskDetailPageActions(defaultParams));

      await expect(
        act(async () => {
          await result.current.handleUploadAttachment(file);
        })
      ).rejects.toThrow('Upload failed');
    });

    it('does nothing when entityTaskId is undefined', async () => {
      const file = new File(['x'], 'noop.pdf');
      const { result } = renderHook(() =>
        useTaskDetailPageActions({ ...defaultParams, entityTaskId: undefined })
      );

      await act(async () => {
        await result.current.handleUploadAttachment(file);
      });

      expect(fileApi.uploadFile).not.toHaveBeenCalled();
    });
  });

  describe('handleDownloadAttachment', () => {
    it('creates an anchor, clicks it, then revokes the object URL', async () => {
      const blob = new Blob(['pdf content'], { type: 'application/pdf' });
      vi.mocked(fileApi.downloadFile).mockResolvedValue(blob);

      const clickSpy = vi.fn();
      const origCreate = document.createElement.bind(document);
      vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
        if (tag === 'a') {
          const a = origCreate('a');
          a.click = clickSpy;
          return a;
        }
        return origCreate(tag);
      });

      const { result } = renderHook(() => useTaskDetailPageActions(defaultParams));

      await act(async () => {
        await result.current.handleDownloadAttachment('att-1', 'report.pdf');
      });

      expect(fileApi.downloadFile).toHaveBeenCalledWith('file-1');
      expect(clickSpy).toHaveBeenCalledTimes(1);
      expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:mock-url');

      vi.restoreAllMocks();
      // Re-apply DOM stubs removed by restoreAllMocks
      appendChildSpy.mockImplementation((node) => node);
    });

    it('does nothing when attachment id is not found', async () => {
      const { result } = renderHook(() => useTaskDetailPageActions(defaultParams));

      await act(async () => {
        await result.current.handleDownloadAttachment('att-missing', 'ghost.pdf');
      });

      expect(fileApi.downloadFile).not.toHaveBeenCalled();
    });
  });

  describe('handleDeleteAttachment', () => {
    it('calls deleteFile and resets isDeletingAttachment', async () => {
      vi.mocked(fileApi.deleteFile).mockResolvedValue({
        isSuccess: true, isFailure: false, error: null, value: undefined,
      });

      const { result } = renderHook(() => useTaskDetailPageActions(defaultParams));

      await act(async () => {
        await result.current.handleDeleteAttachment('att-1');
      });

      expect(fileApi.deleteFile).toHaveBeenCalledWith('file-1');
      expect(result.current.isDeletingAttachment).toBe(false);
    });

    it('sets isDeletingAttachment=false even when deleteFile throws', async () => {
      vi.mocked(fileApi.deleteFile).mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() => useTaskDetailPageActions(defaultParams));

      await expect(
        act(async () => {
          await result.current.handleDeleteAttachment('att-1');
        })
      ).rejects.toThrow('Network error');

      // finally block must still run
      expect(result.current.isDeletingAttachment).toBe(false);
    });

    it('does nothing when attachment is not found in the list', async () => {
      const { result } = renderHook(() => useTaskDetailPageActions(defaultParams));

      await act(async () => {
        await result.current.handleDeleteAttachment('att-missing');
      });

      expect(fileApi.deleteFile).not.toHaveBeenCalled();
    });
  });

  // ─── Pending state flags (passed through from underlying mutations) ──────

  describe('loading flag delegation', () => {
    it('exposes isPending flags from underlying mutations', () => {
      mutationHookMocks.useAddComment.mockReturnValue({
        mutateAsync: vi.fn(),
        isPending: true,
      } as unknown as ReturnType<typeof mutations.useAddComment>);

      const { result } = renderHook(() => useTaskDetailPageActions(defaultParams));

      expect(result.current.isAddingComment).toBe(true);
    });
  });
});
