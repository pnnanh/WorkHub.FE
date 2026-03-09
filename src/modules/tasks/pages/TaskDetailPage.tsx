/**
 * Task Detail Page
 */

import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTask, useTaskHistory, useTaskAttachments } from '../hooks';
import { TaskComments, Checklist, TaskHistory, TaskAttachments } from '../components';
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
} from '../hooks/useTaskMutations';
import Alert from '../../../shared/components/ui/Alert';
import Spinner from '../../../shared/components/ui/Spinner';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Badge from '../../../shared/components/ui/Badge';
import Select from '../../../shared/components/ui/Select';
import { TaskStatus, TaskPriority } from '../types';
import { uploadFile, downloadFile, deleteFile } from '../../files-storage/api/files.api';
import { FileVisibility } from '../../files-storage/types/file.types';

const statusColor: Record<TaskStatus, 'success' | 'info' | 'warning' | 'default' | 'danger'> = {
  ToDo: 'default',
  InProgress: 'info',
  InReview: 'warning',
  Done: 'success',
  Cancelled: 'danger',
};

const priorityColor: Record<TaskPriority, 'success' | 'info' | 'warning' | 'danger'> = {
  Low: 'success',
  Medium: 'info',
  High: 'warning',
  Urgent: 'danger',
};

const TaskDetailPage: React.FC = () => {
  const { t } = useTranslation('tasks');
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const { data: task, isPending, error, refetch } = useTask(id);
  const { data: history, isPending: isHistoryLoading, error: historyError } = useTaskHistory(id);
  const {
    data: attachments,
    isPending: isAttachmentsLoading,
    error: attachmentsError,
    refetch: refetchAttachments,
  } = useTaskAttachments(id);
  const { mutateAsync: addComment, isPending: isAddingComment } = useAddComment(id);
  const { mutateAsync: updateComment } = useUpdateComment(id);
  const { mutateAsync: deleteComment } = useDeleteComment(id);
  const { mutateAsync: changeStatus } = useChangeTaskStatus(id);
  const { mutateAsync: addChecklistItem, isPending: isAddingChecklist } = useAddChecklistItem(id);
  const { mutateAsync: toggleChecklistItem } = useToggleChecklistItem(id);
  const { mutateAsync: addReminder, isPending: isAddingReminder } = useAddReminder(id);
  const { mutateAsync: addAttachment, isPending: isUploadingAttachment } = useAddTaskAttachment(id);
  const { mutateAsync: duplicate, isPending: isDuplicating } = useDuplicateTask();

  const [isSettingReminder, setIsSettingReminder] = React.useState(false);
  const [reminderDate, setReminderDate] = React.useState('');
  const [isDeletingAttachment, setIsDeletingAttachment] = React.useState(false);

  const handleAddComment = async (content: string) => {
    await addComment({ content });
    refetch();
  };

  const handleUpdateComment = async (commentId: string, content: string) => {
    await updateComment({ commentId, payload: { content } });
    refetch();
  };

  const handleDeleteComment = async (commentId: string) => {
    await deleteComment(commentId);
    refetch();
  };

  const handleStatusChange = async (status: TaskStatus) => {
    await changeStatus({ newStatus: status });
    refetch();
  };

  const handleAddChecklist = async (description: string) => {
    await addChecklistItem({ description });
    refetch();
  };

  const handleToggleChecklist = async (itemId: string) => {
    await toggleChecklistItem(itemId);
    refetch();
  };

  const handleSetReminder = async () => {
    if (!reminderDate) return;
    await addReminder({ reminderAt: new Date(reminderDate).toISOString() });
    setIsSettingReminder(false);
    setReminderDate('');
    // Ideally show success toast
  };

  const handleDuplicate = async () => {
    if (!id) return;
    const newTask = await duplicate(id);
    navigate(`/tasks/${newTask.id}`);
  };

  const handleUploadAttachment = async (file: File) => {
    if (!task?.id) return;
    const uploadResponse = await uploadFile({
      file,
      entityType: 'Task',
      entityId: task.id,
      visibility: FileVisibility.Organization,
    });

    if (!uploadResponse.isSuccess || !uploadResponse.value) {
      throw new Error(uploadResponse.error?.message || 'File upload failed');
    }

    await addAttachment({ fileId: uploadResponse.value.fileId });
    await refetchAttachments();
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
      await refetchAttachments();
    } finally {
      setIsDeletingAttachment(false);
    }
  };

  if (isPending) return <div className="p-6"><Spinner /></div>;
  if (error || !task) return <Alert variant="error" description={error?.message || t('pages.detail.loadFailed')} />;

  const getStatusLabel = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.ToDo:
        return t('status.toDo');
      case TaskStatus.InProgress:
        return t('status.inProgress');
      case TaskStatus.InReview:
        return t('status.inReview');
      case TaskStatus.Done:
        return t('status.done');
      case TaskStatus.Cancelled:
      default:
        return t('status.cancelled');
    }
  };

  const getPriorityLabel = (priority: TaskPriority) => {
    switch (priority) {
      case TaskPriority.Low:
        return t('priority.low');
      case TaskPriority.Medium:
        return t('priority.medium');
      case TaskPriority.High:
        return t('priority.high');
      case TaskPriority.Urgent:
      default:
        return t('priority.urgent');
    }
  };

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-2xl">{task.title}</CardTitle>
              <div className="mt-2 flex items-center gap-3">
                <Badge variant={statusColor[task.status]}>{getStatusLabel(task.status)}</Badge>
                <Badge variant={priorityColor[task.priority]}>{getPriorityLabel(task.priority)}</Badge>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Select
                value={task.status}
                onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
                className="w-40"
              >
                <option value={TaskStatus.ToDo}>{t('status.toDo')}</option>
                <option value={TaskStatus.InProgress}>{t('status.inProgress')}</option>
                <option value={TaskStatus.InReview}>{t('status.inReview')}</option>
                <option value={TaskStatus.Done}>{t('status.done')}</option>
                <option value={TaskStatus.Cancelled}>{t('status.cancelled')}</option>
              </Select>
              <Button
                variant="outline"
                onClick={handleDuplicate}
                isLoading={isDuplicating}
              >
                {t('pages.detail.duplicate')}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {task.description && (
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-1">{t('pages.detail.description')}</h3>
              <p className="text-foreground">{task.description}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-semibold text-foreground">{t('pages.detail.assignee')}:</span>{' '}
              <span className="text-foreground">{task.assigneeName || t('pages.detail.unassigned')}</span>
            </div>
            <div>
              <span className="font-semibold text-foreground">{t('pages.detail.creator')}:</span>{' '}
              <span className="text-foreground">{task.creatorName || t('pages.detail.unknown')}</span>
            </div>
            {task.dueDate && (
              <div>
                <span className="font-semibold text-foreground">{t('pages.detail.dueDate')}:</span>{' '}
                <span className="text-foreground">
                  {new Date(task.dueDate).toLocaleString()}
                </span>
              </div>
            )}
            {task.completedAt && (
              <div>
                <span className="font-semibold text-foreground">{t('pages.detail.completed')}:</span>{' '}
                <span className="text-foreground">
                  {new Date(task.completedAt).toLocaleString()}
                </span>
              </div>
            )}
            <div>
              <span className="font-semibold text-foreground">{t('pages.detail.created')}:</span>{' '}
              <span className="text-foreground">
                {new Date(task.createdAt).toLocaleString()}
              </span>
            </div>

            <div className="col-span-2 pt-2 border-t border-border">
              <div className="flex items-center gap-4">
                <span className="font-semibold text-foreground">{t('pages.detail.reminder')}:</span>
                {!isSettingReminder ? (
                  <Button variant="outline" size="sm" onClick={() => setIsSettingReminder(true)}>
                    {t('pages.detail.setReminder')}
                  </Button>
                ) : (
                  <div className="flex items-center gap-2">
                    <Input
                      type="datetime-local"
                      value={reminderDate}
                      onChange={(e) => setReminderDate(e.target.value)}
                      className="w-auto h-8 text-sm py-1"
                    />
                    <Button size="sm" onClick={handleSetReminder} isLoading={isAddingReminder}>{t('pages.detail.save')}</Button>
                    <Button size="sm" variant="ghost" onClick={() => setIsSettingReminder(false)}>{t('pages.detail.cancel')}</Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <Checklist
            items={task.checklistItems || []}
            onAdd={handleAddChecklist}
            onToggle={handleToggleChecklist}
            isAdding={isAddingChecklist}
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <TaskComments
            comments={task.comments || []}
            onAddComment={handleAddComment}
            onUpdateComment={handleUpdateComment}
            onDeleteComment={handleDeleteComment}
            isAdding={isAddingComment}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('attachments.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          {attachmentsError && <Alert variant="error" description={attachmentsError.message} />}
          {isAttachmentsLoading && (
            <div className="flex items-center justify-center py-6">
              <Spinner />
            </div>
          )}
          {!isAttachmentsLoading && (
            <TaskAttachments
              attachments={attachments || []}
              onUpload={handleUploadAttachment}
              onDownload={handleDownloadAttachment}
              onDelete={handleDeleteAttachment}
              isUploading={isUploadingAttachment}
              isDeleting={isDeletingAttachment}
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('pages.detail.history')}</CardTitle>
        </CardHeader>
        <CardContent>
          {historyError && <Alert variant="error" description={historyError.message} />}
          <TaskHistory history={history || []} isLoading={isHistoryLoading} />
        </CardContent>
      </Card>
    </div>
  );
};

export default TaskDetailPage;


