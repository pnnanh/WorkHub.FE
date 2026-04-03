/**
 * Tasks List Page
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation('tasks');
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | ''>('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [organizationId, setOrganizationId] = useState('');

  const { data: usersData } = useUsers({ pageSize: 50 });
  const { data: organizationsData } = useOrganizations({ pageSize: 50 });

  const effectiveOrganizationId = organizationId || organizationsData?.items?.[0]?.id || '';

  const teamId = '';

  const { data, isPending, error, refetch } = useTasks({
    organizationId: effectiveOrganizationId || undefined,
    search: search || undefined,
    status: statusFilter || undefined,
    priority: priorityFilter || undefined,
    assigneeId: assigneeFilter || undefined,
    teamId: teamId || undefined,
  });

  const { data: stats, isPending: isStatsLoading, error: statsError } = useTaskStatistics(
    effectiveOrganizationId || undefined,
    teamId || undefined
  );

  const { data: overdueTasks, isPending: isOverdueLoading, error: overdueError } = useOverdueTasks();

  const createTask = useCreateTask();
  const isCreating = createTask.isPending;

  const handleCreate = async (values: CreateTaskFormValues) => {
    await createTask.mutateAsync(values);
    setIsCreateModalOpen(false);
    refetch();
  };

  if (isPending) return <div className="p-6"><Spinner /></div>;
  if (error) return <Alert variant="error" description={error.message} />;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">{t('title')}</h1>
        <Button onClick={() => setIsCreateModalOpen(true)} disabled={!effectiveOrganizationId}>
          {t('createTask')}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('overview.title')}</CardTitle>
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
              <div className="rounded-lg border border-border bg-muted p-4">
                <div className="text-sm text-muted-foreground">{t('overview.total')}</div>
                <div className="text-2xl font-semibold text-foreground">{stats.totalTasks}</div>
              </div>
              <div className="rounded-lg border border-border bg-muted p-4">
                <div className="text-sm text-muted-foreground">{t('overview.toDo')}</div>
                <div className="text-2xl font-semibold text-foreground">{stats.todoCount}</div>
              </div>
              <div className="rounded-lg border border-border bg-muted p-4">
                <div className="text-sm text-muted-foreground">{t('overview.inProgress')}</div>
                <div className="text-2xl font-semibold text-foreground">{stats.inProgressCount}</div>
              </div>
              <div className="rounded-lg border border-border bg-muted p-4">
                <div className="text-sm text-muted-foreground">{t('overview.inReview')}</div>
                <div className="text-2xl font-semibold text-foreground">{stats.inReviewCount}</div>
              </div>
              <div className="rounded-lg border border-border bg-muted p-4">
                <div className="text-sm text-muted-foreground">{t('overview.done')}</div>
                <div className="text-2xl font-semibold text-foreground">{stats.doneCount}</div>
              </div>
              <div className="rounded-lg border border-border bg-muted p-4">
                <div className="text-sm text-muted-foreground">{t('overview.cancelled')}</div>
                <div className="text-2xl font-semibold text-foreground">{stats.cancelledCount}</div>
              </div>
              <div className="rounded-lg border border-border bg-rose-50 p-4">
                <div className="text-sm text-rose-600">{t('overview.overdue')}</div>
                <div className="text-2xl font-semibold text-rose-700">{stats.overdueCount}</div>
              </div>
              <div className="rounded-lg border border-border bg-amber-50 p-4">
                <div className="text-sm text-amber-600">{t('overview.dueToday')}</div>
                <div className="text-2xl font-semibold text-amber-700">{stats.dueTodayCount}</div>
              </div>
              <div className="rounded-lg border border-border bg-primary/10 p-4">
                <div className="text-sm text-primary">{t('overview.dueThisWeek')}</div>
                <div className="text-2xl font-semibold text-primary">{stats.dueThisWeekCount}</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center gap-4">
        <Select value={effectiveOrganizationId} onChange={(e) => setOrganizationId(e.target.value)}>
          <option value="">{t('filters.selectOrganization')}</option>
          {organizationsData?.items?.map((org) => (
            <option key={org.id} value={org.id}>
              {org.name}
            </option>
          ))}
        </Select>
        <Input
          placeholder={t('searchPlaceholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md"
        />
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as TaskStatus | '')}>
          <option value="">{t('filters.allStatus')}</option>
          <option value={TaskStatus.ToDo}>{t('status.toDo')}</option>
          <option value={TaskStatus.InProgress}>{t('status.inProgress')}</option>
          <option value={TaskStatus.InReview}>{t('status.inReview')}</option>
          <option value={TaskStatus.Done}>{t('status.done')}</option>
        </Select>
        <Select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | '')}>
          <option value="">{t('filters.allPriority')}</option>
          <option value={TaskPriority.Low}>{t('priority.low')}</option>
          <option value={TaskPriority.Medium}>{t('priority.medium')}</option>
          <option value={TaskPriority.High}>{t('priority.high')}</option>
          <option value={TaskPriority.Urgent}>{t('priority.urgent')}</option>
        </Select>
        <Select value={assigneeFilter} onChange={(e) => setAssigneeFilter(e.target.value)}>
          <option value="">{t('filters.allAssignees')}</option>
          {usersData?.items.map((user) => (
            <option key={user.id} value={user.id}>
              {user.firstName} {user.lastName} ({user.email})
            </option>
          ))}
        </Select>
        <Button variant="outline" onClick={() => refetch()}>
          {t('refresh')}
        </Button>
      </div>

      <TaskList
        tasks={data?.items || []}
        onViewTask={(id) => navigate(`/tasks/${id}`)}
      />

      {data?.items?.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          {t('noTasksFound')}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t('overdueSection.title')}</CardTitle>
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
            <div className="text-center py-8 text-muted-foreground">{t('overdueSection.noOverdue')}</div>
          )}
        </CardContent>
      </Card>

      {effectiveOrganizationId && (
        <Modal
          open={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title={t('createTask')}
        >
          <TaskForm
            organizationId={effectiveOrganizationId}
            teamId={teamId}
            onSubmit={handleCreate}
            isSubmitting={isCreating}
            apiError={createTask.error ?? null}
          />
        </Modal>
      )}
    </div>
  );
};

export default TasksPage;


