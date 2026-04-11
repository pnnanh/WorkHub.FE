import { useState } from 'react';
import {
  useAddComment,
  useUpdateComment,
  useDeleteComment,
  useChangeTaskStatus,
  useAddChecklistItem,
  useToggleChecklistItem,
  useAddReminder,
  useAddTaskAttachment,
  useDuplicateTask,
} from './useTaskMutations';
import { uploadFile, downloadFile, deleteFile } from '@/modules/files-storage/api';
import { FileVisibility } from '@/modules/files-storage/types';
import type { TaskAttachment, TaskStatus } from '../types';

interface UseTaskDetailPageActionsParams {
  taskId?: string;
  entityTaskId?: string;
  attachments?: TaskAttachment[];
  refetchTask: () => unknown;
  refetchAttachments: () => unknown;
  navigateToTask: (taskId: string) => void;
}

export const useTaskDetailPageActions = ({
  taskId,
  entityTaskId,
  attachments,
  refetchTask,
  refetchAttachments,
  navigateToTask,
}: UseTaskDetailPageActionsParams) => {
  const { mutateAsync: addComment, isPending: isAddingComment } = useAddComment(taskId);
  const { mutateAsync: updateComment } = useUpdateComment(taskId);
  const { mutateAsync: deleteComment } = useDeleteComment(taskId);
  const { mutateAsync: changeStatus } = useChangeTaskStatus(taskId);
  const { mutateAsync: addChecklistItem, isPending: isAddingChecklist } = useAddChecklistItem(taskId);
  const { mutateAsync: toggleChecklistItem } = useToggleChecklistItem(taskId);
  const { mutateAsync: addReminder, isPending: isAddingReminder } = useAddReminder(taskId);
  const { mutateAsync: addAttachment, isPending: isUploadingAttachment } = useAddTaskAttachment(taskId);
  const { mutateAsync: duplicate, isPending: isDuplicating } = useDuplicateTask();

  const [isSettingReminder, setIsSettingReminder] = useState(false);
  const [reminderDate, setReminderDate] = useState('');
  const [isDeletingAttachment, setIsDeletingAttachment] = useState(false);

  const handleAddComment = async (content: string) => {
    await addComment({ content });
    await Promise.resolve(refetchTask());
  };

  const handleUpdateComment = async (commentId: string, content: string) => {
    await updateComment({ commentId, payload: { content } });
    await Promise.resolve(refetchTask());
  };

  const handleDeleteComment = async (commentId: string) => {
    await deleteComment(commentId);
    await Promise.resolve(refetchTask());
  };

  const handleStatusChange = async (status: TaskStatus) => {
    await changeStatus({ newStatus: status });
    await Promise.resolve(refetchTask());
  };

  const handleAddChecklist = async (description: string) => {
    await addChecklistItem({ description });
    await Promise.resolve(refetchTask());
  };

  const handleToggleChecklist = async (itemId: string) => {
    await toggleChecklistItem(itemId);
    await Promise.resolve(refetchTask());
  };

  const handleSetReminder = async () => {
    if (!reminderDate) return;
    await addReminder({ reminderAt: new Date(reminderDate).toISOString() });
    setIsSettingReminder(false);
    setReminderDate('');
  };

  const handleCancelReminder = () => {
    setIsSettingReminder(false);
    setReminderDate('');
  };

  const handleDuplicate = async () => {
    if (!taskId) return;
    const newTask = await duplicate(taskId);
    navigateToTask(newTask.id);
  };

  const handleUploadAttachment = async (file: File) => {
    if (!entityTaskId) return;

    const uploadResponse = await uploadFile({
      file,
      entityType: 'Task',
      entityId: entityTaskId,
      visibility: FileVisibility.Organization,
    });

    if (!uploadResponse.isSuccess || !uploadResponse.value) {
      throw new Error(uploadResponse.error?.message || 'File upload failed');
    }

    await addAttachment({ fileId: uploadResponse.value.fileId });
    await Promise.resolve(refetchAttachments());
  };

  const handleDownloadAttachment = async (attachmentId: string, fileName: string) => {
    const attachment = attachments?.find((item) => item.id === attachmentId);
    if (!attachment) return;

    const blob = await downloadFile(attachment.fileId);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDeleteAttachment = async (attachmentId: string) => {
    const attachment = attachments?.find((item) => item.id === attachmentId);
    if (!attachment) return;

    setIsDeletingAttachment(true);
    try {
      await deleteFile(attachment.fileId);
      await Promise.resolve(refetchAttachments());
    } finally {
      setIsDeletingAttachment(false);
    }
  };

  return {
    handleAddComment,
    handleUpdateComment,
    handleDeleteComment,
    handleStatusChange,
    handleAddChecklist,
    handleToggleChecklist,
    handleSetReminder,
    handleCancelReminder,
    handleDuplicate,
    handleUploadAttachment,
    handleDownloadAttachment,
    handleDeleteAttachment,
    isAddingComment,
    isAddingChecklist,
    isAddingReminder,
    isUploadingAttachment,
    isDuplicating,
    isDeletingAttachment,
    isSettingReminder,
    setIsSettingReminder,
    reminderDate,
    setReminderDate,
  };
};

export default useTaskDetailPageActions;