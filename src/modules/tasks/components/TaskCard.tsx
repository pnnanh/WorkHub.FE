/**
 * Task Card component
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import Badge from '../../../shared/components/ui/Badge';
import Button from '../../../shared/components/ui/Button';
import type { Task, TaskStatus, TaskPriority } from '../types';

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

interface TaskCardProps {
  task: Task;
}

const TaskCard: React.FC<TaskCardProps> = ({ task }) => {
  const navigate = useNavigate();

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="text-base">{task.title}</CardTitle>
          <div className="flex gap-2">
            <Badge variant={statusColor[task.status]}>{task.status}</Badge>
            <Badge variant={priorityColor[task.priority]}>{task.priority}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {task.description && (
          <p className="mb-3 text-sm text-foreground line-clamp-2">{task.description}</p>
        )}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="space-y-1">
            {task.assigneeName && <div>Assignee: {task.assigneeName}</div>}
            {task.dueDate && (
              <div>Due: {new Date(task.dueDate).toLocaleDateString()}</div>
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/tasks/${task.id}`)}
          >
            View
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default TaskCard;


