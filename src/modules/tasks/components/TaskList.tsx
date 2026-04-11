/**
 * Task List component
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import Table, { TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../shared/components/ui/Table';
import Badge from '../../../shared/components/ui/Badge';
import Button from '../../../shared/components/ui/Button';
import type { Task, TaskStatus, TaskPriority } from '../types';
import { formatLocaleDate } from '@/core/utils/date.utils';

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

interface TaskListProps {
  tasks: Task[];
  onViewTask: (taskId: string) => void;
}

const TaskList: React.FC<TaskListProps> = ({ tasks, onViewTask }) => {
  const { t } = useTranslation(['tasks', 'common']);
  const statusLabels: Record<TaskStatus, string> = {
    ToDo: t('status.toDo'),
    InProgress: t('status.inProgress'),
    InReview: t('status.inReview'),
    Done: t('status.done'),
    Cancelled: t('status.cancelled'),
  };
  const priorityLabels: Record<TaskPriority, string> = {
    Low: t('priority.low'),
    Medium: t('priority.medium'),
    High: t('priority.high'),
    Urgent: t('priority.urgent'),
  };

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('table.title')}</TableHead>
            <TableHead>{t('table.status')}</TableHead>
            <TableHead>{t('table.priority')}</TableHead>
            <TableHead>{t('table.assignee')}</TableHead>
            <TableHead>{t('table.dueDate')}</TableHead>
            <TableHead>{t('table.actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((task) => (
            <TableRow key={task.id}>
              <TableCell className="font-medium">{task.title}</TableCell>
              <TableCell>
                <Badge variant={statusColor[task.status]}>{statusLabels[task.status]}</Badge>
              </TableCell>
              <TableCell>
                <Badge variant={priorityColor[task.priority]}>{priorityLabels[task.priority]}</Badge>
              </TableCell>
              <TableCell>{task.assigneeName || t('pages.detail.unassigned')}</TableCell>
              <TableCell>
                {task.dueDate ? formatLocaleDate(task.dueDate) : t('table.notAvailable')}
              </TableCell>
              <TableCell>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onViewTask(task.id)}
                >
                  {t('common.view')}
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {tasks.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-sm text-muted-foreground">
                {t('noTasksFound')}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default TaskList;


