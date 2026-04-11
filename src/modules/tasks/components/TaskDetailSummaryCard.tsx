import React from 'react';
import { useTranslation } from 'react-i18next';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Badge from '../../../shared/components/ui/Badge';
import Select from '../../../shared/components/ui/Select';
import { TaskPriority, TaskStatus, type TaskDetails } from '../types';
import { formatLocaleDateTime } from '@/core/utils/date.utils';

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

interface TaskDetailSummaryCardProps {
  task: TaskDetails;
  onStatusChange: (status: TaskStatus) => Promise<void>;
  onDuplicate: () => Promise<void>;
  isDuplicating: boolean;
  isSettingReminder: boolean;
  onOpenReminder: () => void;
  reminderDate: string;
  onReminderDateChange: (value: string) => void;
  onSaveReminder: () => Promise<void>;
  onCancelReminder: () => void;
  isAddingReminder: boolean;
}

const TaskDetailSummaryCard: React.FC<TaskDetailSummaryCardProps> = ({
  task,
  onStatusChange,
  onDuplicate,
  isDuplicating,
  isSettingReminder,
  onOpenReminder,
  reminderDate,
  onReminderDateChange,
  onSaveReminder,
  onCancelReminder,
  isAddingReminder,
}) => {
  const { t } = useTranslation('tasks');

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
              onChange={(event) => void onStatusChange(event.target.value as TaskStatus)}
              className="w-40"
            >
              <option value={TaskStatus.ToDo}>{t('status.toDo')}</option>
              <option value={TaskStatus.InProgress}>{t('status.inProgress')}</option>
              <option value={TaskStatus.InReview}>{t('status.inReview')}</option>
              <option value={TaskStatus.Done}>{t('status.done')}</option>
              <option value={TaskStatus.Cancelled}>{t('status.cancelled')}</option>
            </Select>
            <Button variant="outline" onClick={() => void onDuplicate()} isLoading={isDuplicating}>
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
              <span className="text-foreground">{formatLocaleDateTime(task.dueDate)}</span>
            </div>
          )}
          {task.completedAt && (
            <div>
              <span className="font-semibold text-foreground">{t('pages.detail.completed')}:</span>{' '}
              <span className="text-foreground">{formatLocaleDateTime(task.completedAt)}</span>
            </div>
          )}
          <div>
            <span className="font-semibold text-foreground">{t('pages.detail.created')}:</span>{' '}
            <span className="text-foreground">{formatLocaleDateTime(task.createdAt)}</span>
          </div>

          <div className="col-span-2 pt-2 border-t border-border">
            <div className="flex items-center gap-4">
              <span className="font-semibold text-foreground">{t('pages.detail.reminder')}:</span>
              {!isSettingReminder ? (
                <Button variant="outline" size="sm" onClick={onOpenReminder}>
                  {t('pages.detail.setReminder')}
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Input
                    type="datetime-local"
                    value={reminderDate}
                    onChange={(event) => onReminderDateChange(event.target.value)}
                    className="w-auto h-8 text-sm py-1"
                  />
                  <Button size="sm" onClick={() => void onSaveReminder()} isLoading={isAddingReminder}>
                    {t('pages.detail.save')}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={onCancelReminder}>
                    {t('pages.detail.cancel')}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TaskDetailSummaryCard;