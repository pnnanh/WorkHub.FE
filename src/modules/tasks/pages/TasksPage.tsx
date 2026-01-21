/**
 * Tasks List Page
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTasks } from '../hooks';
import { TaskList, TaskForm } from '../components';
import Alert from '../../../shared/components/ui/Alert';
import Spinner from '../../../shared/components/ui/Spinner';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Modal from '../../../shared/components/ui/Modal';
import Select from '../../../shared/components/ui/Select';
import { useCreateTask } from '../hooks/useTaskMutations';
import { TaskStatus, TaskPriority, type CreateTaskFormValues } from '../types';
import { useUsers } from '../../users/hooks';

const TasksPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | ''>('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const { data: usersData } = useUsers({ pageSize: 50 });

  // TODO: Get organizationId from context or user selection
  const organizationId = '';
  const teamId = '';

  const { data, isPending, error, refetch } = useTasks({
    search: search || undefined,
    status: statusFilter || undefined,
    priority: priorityFilter || undefined,
    assigneeId: assigneeFilter || undefined,
    teamId: teamId || undefined,
  });

  const { mutateAsync: createTask, isPending: isCreating } = useCreateTask();

  const handleCreate = async (values: CreateTaskFormValues) => {
    await createTask(values);
    setIsCreateModalOpen(false);
    refetch();
  };

  if (isPending) return <div className="p-6"><Spinner /></div>;
  if (error) return <Alert variant="error" description={error.message} />;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Tasks</h1>
        <Button onClick={() => setIsCreateModalOpen(true)} disabled={!organizationId}>
          Create Task
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Input
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md"
        />
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as TaskStatus | '')}>
          <option value="">All Status</option>
          <option value={TaskStatus.ToDo}>To Do</option>
          <option value={TaskStatus.InProgress}>In Progress</option>
          <option value={TaskStatus.InReview}>In Review</option>
          <option value={TaskStatus.Done}>Done</option>
        </Select>
        <Select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | '')}>
          <option value="">All Priority</option>
          <option value={TaskPriority.Low}>Low</option>
          <option value={TaskPriority.Medium}>Medium</option>
          <option value={TaskPriority.High}>High</option>
          <option value={TaskPriority.Urgent}>Urgent</option>
        </Select>
        <Select value={assigneeFilter} onChange={(e) => setAssigneeFilter(e.target.value)}>
          <option value="">All Assignees</option>
          {usersData?.items.map((user) => (
            <option key={user.id} value={user.id}>
              {user.firstName} {user.lastName} ({user.email})
            </option>
          ))}
        </Select>
        <Button variant="outline" onClick={() => refetch()}>
          Refresh
        </Button>
      </div>

      <TaskList
        tasks={data?.items || []}
        onViewTask={(id) => navigate(`/tasks/${id}`)}
      />

      {data?.items?.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          No tasks found
        </div>
      )}

      {organizationId && (
        <Modal
          open={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Create Task"
        >
          <TaskForm
            organizationId={organizationId}
            teamId={teamId}
            onSubmit={handleCreate}
            isSubmitting={isCreating}
          />
        </Modal>
      )}
    </div>
  );
};

export default TasksPage;
