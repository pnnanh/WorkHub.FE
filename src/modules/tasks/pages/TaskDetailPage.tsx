/**
 * Task Detail Page
 */

import React from 'react';
import { useParams } from 'react-router-dom';
import { useTask } from '../hooks';
import { TaskComments } from '../components';
import { useAddComment, useDeleteComment, useChangeTaskStatus } from '../hooks/useTaskMutations';
import Alert from '../../../shared/components/ui/Alert';
import Spinner from '../../../shared/components/ui/Spinner';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import Badge from '../../../shared/components/ui/Badge';
import Select from '../../../shared/components/ui/Select';
import { TaskStatus, TaskPriority } from '../types';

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
  const { id } = useParams<{ id: string }>();

  const { data: task, isPending, error, refetch } = useTask(id);
  const { mutateAsync: addComment, isPending: isAddingComment } = useAddComment(id);
  const { mutateAsync: deleteComment } = useDeleteComment(id);
  const { mutateAsync: changeStatus } = useChangeTaskStatus(id);

  const handleAddComment = async (content: string) => {
    await addComment({ content });
    refetch();
  };

  const handleDeleteComment = async (commentId: string) => {
    await deleteComment(commentId);
    refetch();
  };

  const handleStatusChange = async (status: TaskStatus) => {
    await changeStatus({ status });
    refetch();
  };

  if (isPending) return <div className="p-6"><Spinner /></div>;
  if (error || !task) return <Alert variant="error" description={error?.message || 'Failed to load task'} />;

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-2xl">{task.title}</CardTitle>
              <div className="mt-2 flex items-center gap-3">
                <Badge variant={statusColor[task.status]}>{task.status}</Badge>
                <Badge variant={priorityColor[task.priority]}>{task.priority}</Badge>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Select
                value={task.status}
                onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
                className="w-40"
              >
                <option value={TaskStatus.ToDo}>To Do</option>
                <option value={TaskStatus.InProgress}>In Progress</option>
                <option value={TaskStatus.InReview}>In Review</option>
                <option value={TaskStatus.Done}>Done</option>
                <option value={TaskStatus.Cancelled}>Cancelled</option>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {task.description && (
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-1">Description</h3>
              <p className="text-slate-700">{task.description}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-semibold text-slate-900">Assignee:</span>{' '}
              <span className="text-slate-700">{task.assigneeName || 'Unassigned'}</span>
            </div>
            <div>
              <span className="font-semibold text-slate-900">Creator:</span>{' '}
              <span className="text-slate-700">{task.creatorName || 'Unknown'}</span>
            </div>
            {task.dueDate && (
              <div>
                <span className="font-semibold text-slate-900">Due Date:</span>{' '}
                <span className="text-slate-700">
                  {new Date(task.dueDate).toLocaleString()}
                </span>
              </div>
            )}
            {task.completedAt && (
              <div>
                <span className="font-semibold text-slate-900">Completed:</span>{' '}
                <span className="text-slate-700">
                  {new Date(task.completedAt).toLocaleString()}
                </span>
              </div>
            )}
            <div>
              <span className="font-semibold text-slate-900">Created:</span>{' '}
              <span className="text-slate-700">
                {new Date(task.createdAt).toLocaleString()}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <TaskComments
            comments={task.comments || []}
            onAddComment={handleAddComment}
            onDeleteComment={handleDeleteComment}
            isAdding={isAddingComment}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default TaskDetailPage;
