/**
 * Task List component
 */

import React from 'react';
import Table, { TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../shared/components/ui/Table';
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

interface TaskListProps {
  tasks: Task[];
  onViewTask: (taskId: string) => void;
}

const TaskList: React.FC<TaskListProps> = ({ tasks, onViewTask }) => {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Assignee</TableHead>
            <TableHead>Due Date</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((task) => (
            <TableRow key={task.id}>
              <TableCell className="font-medium">{task.title}</TableCell>
              <TableCell>
                <Badge variant={statusColor[task.status]}>{task.status}</Badge>
              </TableCell>
              <TableCell>
                <Badge variant={priorityColor[task.priority]}>{task.priority}</Badge>
              </TableCell>
              <TableCell>{task.assigneeName || 'Unassigned'}</TableCell>
              <TableCell>
                {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}
              </TableCell>
              <TableCell>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onViewTask(task.id)}
                >
                  View
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {tasks.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-sm text-muted-foreground">
                No tasks found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default TaskList;


