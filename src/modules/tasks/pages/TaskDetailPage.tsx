/**
 * Task Detail Page
 */

import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTask, useTaskHistory, useTaskAttachments, useTaskDetailPageActions } from '../hooks';
import { TaskComments, Checklist, TaskHistory, TaskAttachments, TaskDetailSummaryCard } from '../components';
import Alert from '../../../shared/components/ui/Alert';
import Spinner from '../../../shared/components/ui/Spinner';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';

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
  const taskActions = useTaskDetailPageActions({
    taskId: id,
    entityTaskId: task?.id,
    attachments,
    refetchTask: refetch,
    refetchAttachments,
    navigateToTask: (nextTaskId) => navigate(`/tasks/${nextTaskId}`),
  });

  if (isPending) return <div className="p-6"><Spinner /></div>;
  if (error || !task) return <Alert variant="error" description={error?.message || t('pages.detail.loadFailed')} />;

  return (
    <div className="p-6 space-y-6">
      <TaskDetailSummaryCard
        task={task}
        onStatusChange={taskActions.handleStatusChange}
        onDuplicate={taskActions.handleDuplicate}
        isDuplicating={taskActions.isDuplicating}
        isSettingReminder={taskActions.isSettingReminder}
        onOpenReminder={() => taskActions.setIsSettingReminder(true)}
        reminderDate={taskActions.reminderDate}
        onReminderDateChange={taskActions.setReminderDate}
        onSaveReminder={taskActions.handleSetReminder}
        onCancelReminder={taskActions.handleCancelReminder}
        isAddingReminder={taskActions.isAddingReminder}
      />

      <Card>
        <CardContent className="pt-6">
          <Checklist
            items={task.checklistItems || []}
            onAdd={taskActions.handleAddChecklist}
            onToggle={taskActions.handleToggleChecklist}
            isAdding={taskActions.isAddingChecklist}
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <TaskComments
            comments={task.comments || []}
            onAddComment={taskActions.handleAddComment}
            onUpdateComment={taskActions.handleUpdateComment}
            onDeleteComment={taskActions.handleDeleteComment}
            isAdding={taskActions.isAddingComment}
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
              onUpload={taskActions.handleUploadAttachment}
              onDownload={taskActions.handleDownloadAttachment}
              onDelete={taskActions.handleDeleteAttachment}
              isUploading={taskActions.isUploadingAttachment}
              isDeleting={taskActions.isDeletingAttachment}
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


