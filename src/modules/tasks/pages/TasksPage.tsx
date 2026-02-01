/**
 * Tasks List Page
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTasks, useTaskStatistics, useOverdueTasks } from '../hooks';
import { TaskList, TaskForm } from '../components';
import Alert from '../../../shared/components/ui/Alert';
import Spinner from '../../../shared/components/ui/Spinner';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Modal from '../../../shared/components/ui/Modal';
import Select from '../../../shared/components/ui/Select';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import { useCreateTask } from '../hooks/useTaskMutations';
import { TaskStatus, TaskPriority, type CreateTaskFormValues } from '../types';
import { useUsers } from '../../users/hooks';
import { useOrganizations } from '../../organizations/hooks';

const TasksPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | ''>('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [organizationId, setOrganizationId] = useState('');

  const { data: usersData } = useUsers({ pageSize: 50 });
  const { data: organizationsData } = useOrganizations({ pageSize: 50 });

  const teamId = '';

  useEffect(() => {
    if (!organizationId && organizationsData?.items?.length) {
      setOrganizationId(organizationsData.items[0].id);
    }
  }, [organizationId, organizationsData]);

  const { data, isPending, error, refetch } = useTasks({
    organizationId: organizationId || undefined,
    search: search || undefined,
    status: statusFilter || undefined,
    priority: priorityFilter || undefined,
    assigneeId: assigneeFilter || undefined,
    teamId: teamId || undefined,
  });

  const { data: stats, isPending: isStatsLoading, error: statsError } = useTaskStatistics(
    organizationId || undefined,
    teamId || undefined
  );

  const { data: overdueTasks, isPending: isOverdueLoading, error: overdueError } = useOverdueTasks();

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

      <Card>
        <CardHeader>
          <CardTitle>Task Overview</CardTitle>
        </CardHeader>
        <CardContent>
          {statsError && <Alert variant="error" description={statsError.message} />}
          {isStatsLoading && (
            <div className="flex items-center justify-center py-6">
              <Spinner />
            </div>
          )}
          {stats && !isStatsLoading && (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="text-sm text-slate-500">Total</div>
                <div className="text-2xl font-semibold text-slate-900">{stats.totalTasks}</div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="text-sm text-slate-500">To Do</div>
                <div className="text-2xl font-semibold text-slate-900">{stats.todoCount}</div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="text-sm text-slate-500">In Progress</div>
                <div className="text-2xl font-semibold text-slate-900">{stats.inProgressCount}</div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="text-sm text-slate-500">In Review</div>
                <div className="text-2xl font-semibold text-slate-900">{stats.inReviewCount}</div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="text-sm text-slate-500">Done</div>
                <div className="text-2xl font-semibold text-slate-900">{stats.doneCount}</div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="text-sm text-slate-500">Cancelled</div>
                <div className="text-2xl font-semibold text-slate-900">{stats.cancelledCount}</div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-rose-50 p-4">
                <div className="text-sm text-rose-600">Overdue</div>
                <div className="text-2xl font-semibold text-rose-700">{stats.overdueCount}</div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-amber-50 p-4">
                <div className="text-sm text-amber-600">Due Today</div>
                <div className="text-2xl font-semibold text-amber-700">{stats.dueTodayCount}</div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-blue-50 p-4">
                <div className="text-sm text-blue-600">Due This Week</div>
                <div className="text-2xl font-semibold text-blue-700">{stats.dueThisWeekCount}</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center gap-4">
        <Select value={organizationId} onChange={(e) => setOrganizationId(e.target.value)}>
          <option value="">Select organization</option>
          {organizationsData?.items?.map((org) => (
            <option key={org.id} value={org.id}>
              {org.name}
            </option>
          ))}
        </Select>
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

      <Card>
        <CardHeader>
          <CardTitle>Overdue Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          {overdueError && <Alert variant="error" description={overdueError.message} />}
          {isOverdueLoading && (
            <div className="flex items-center justify-center py-6">
              <Spinner />
            </div>
          )}
          {!isOverdueLoading && overdueTasks && overdueTasks.length > 0 && (
            <TaskList tasks={overdueTasks} onViewTask={(id) => navigate(`/tasks/${id}`)} />
          )}
          {!isOverdueLoading && overdueTasks && overdueTasks.length === 0 && (
            <div className="text-center py-8 text-slate-500">No overdue tasks</div>
          )}
        </CardContent>
      </Card>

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
