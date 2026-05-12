/**
 * Tasks List Page
 */

import React, { useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useApiMutation, ensureApiResponseSuccess, getApiErrorMessage } from '../../../core/hooks/useApi';
import { useTasks, useTaskStatistics, useOverdueTasks, useTasksPageState } from '../hooks';
import { changeTaskStatus } from '../api';
import { TaskList, TaskForm, TasksPageHeader, TasksFiltersBar, TasksOverviewCard } from '../components';
import Alert from '../../../shared/components/ui/Alert';
import Spinner from '../../../shared/components/ui/Spinner';
import Button from '../../../shared/components/ui/Button';
import Modal from '../../../shared/components/ui/Modal';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import EmptyState from '../../../shared/components/feedback/EmptyState';
import { KanbanBoard } from '../../../shared/components/ui/KanbanBoard';
import { useCreateTask } from '../hooks/useTaskMutations';
import { TaskStatus, TaskPriority, type CreateTaskFormValues } from '../types';
import { useUsers } from '../../users/hooks';
import { useOrganizations } from '../../organizations/hooks';
import type { ApiError } from '../../../core/types/api.types';

const TasksPage: React.FC = () => {
  const { t } = useTranslation('tasks');
  const navigate = useNavigate();

  const { data: usersData } = useUsers({ pageSize: 50 });
  const { data: organizationsData } = useOrganizations({ pageSize: 50 });

  const {
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    assigneeFilter,
    setAssigneeFilter,
    isCreateModalOpen,
    setIsCreateModalOpen,
    setOrganizationId,
    effectiveOrganizationId,
    viewMode,
    setViewMode,
    resetFilters,
  } = useTasksPageState({
    fallbackOrganizationId: organizationsData?.items?.[0]?.id || '',
  });

  const { data, isPending, error, refetch } = useTasks({
    organizationId: effectiveOrganizationId || undefined,
    search: search || undefined,
    status: statusFilter || undefined,
    priority: priorityFilter || undefined,
    assigneeId: assigneeFilter || undefined,
  });

  const { data: stats, isPending: isStatsLoading, error: statsError, refetch: refetchStats } = useTaskStatistics(
    effectiveOrganizationId || undefined
  );

  const {
    data: overdueTasks,
    isPending: isOverdueLoading,
    error: overdueError,
    refetch: refetchOverdue,
  } = useOverdueTasks(effectiveOrganizationId || undefined);

  const createTask = useCreateTask();
  const isCreating = createTask.isPending;
  const changeStatusMutation = useApiMutation<void, ApiError, { taskId: string; newStatus: TaskStatus }>({
    mutationFn: async ({ taskId, newStatus }) => {
      const response = await changeTaskStatus(taskId, { newStatus });
      ensureApiResponseSuccess(response, 'Failed to change task status');
    },
    meta: {
      invalidateQueries: [['tasks'], ['task-statistics'], ['task-history']],
    },
  });

  const kanbanColumns = useMemo(() => {
    const columns = [
      { id: TaskStatus.ToDo, title: t('status.toDo') },
      { id: TaskStatus.InProgress, title: t('status.inProgress') },
      { id: TaskStatus.InReview, title: t('status.inReview') },
      { id: TaskStatus.Done, title: t('status.done') },
      { id: TaskStatus.Cancelled, title: t('status.cancelled') },
    ] as const;
    const items = data?.items ?? [];
    return columns.map((column) => ({
      id: column.id,
      title: column.title,
      tasks: items
        .filter((task) => task.status === column.id)
        .map((task) => ({
          id: task.id,
          title: task.title,
          description: task.description,
          assignee: task.assigneeName,
          priority: (task.priority === TaskPriority.Low
            ? 'low'
            : task.priority === TaskPriority.Medium
              ? 'medium'
              : 'high') as 'low' | 'medium' | 'high',
        })),
    }));
  }, [data?.items, t]);

  const handleTaskClick = useCallback(
    (task: { id: string }) => navigate(`/tasks/${task.id}`),
    [navigate]
  );
  const handleTaskMove = useCallback(
    (taskId: string, _fromColumn: string, toColumn: string) => {
      void changeStatusMutation.mutateAsync({ taskId, newStatus: toColumn as TaskStatus });
    },
    [changeStatusMutation]
  );
  const handleOpenCreate = useCallback(() => setIsCreateModalOpen(true), [setIsCreateModalOpen]);
  const handleCloseCreate = useCallback(() => setIsCreateModalOpen(false), [setIsCreateModalOpen]);

  const handleCreate = async (values: CreateTaskFormValues) => {
    try {
      await createTask.mutateAsync(values);
      setIsCreateModalOpen(false);
    } catch {
      // createTask.error is updated by useApiMutation; the modal stays open
      // so the user sees the error rendered inside TaskForm.
    }
  };

  if (isPending) {
    return (
      <div className="space-y-6 p-6">
        <div className="flex items-center justify-between">
          <div className="h-9 w-40 animate-pulse rounded-lg bg-muted" />
          <div className="h-10 w-56 animate-pulse rounded-lg bg-muted" />
        </div>
        <div className="h-40 animate-pulse rounded-2xl bg-muted/80" />
        <div className="h-14 animate-pulse rounded-xl bg-muted/70" />
        <div className="h-96 animate-pulse rounded-2xl bg-muted/60" />
      </div>
    );
  }
  if (error) {
    return (
      <div className="space-y-4 p-6">
        <Alert variant="error" description={getApiErrorMessage(error)} />
        <Button variant="outline" onClick={() => refetch()}>
          {t('refresh')}
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <TasksPageHeader
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onCreateTask={() => setIsCreateModalOpen(true)}
        disableCreateTask={!effectiveOrganizationId}
      />

      <TasksOverviewCard
        stats={stats}
        isLoading={isStatsLoading}
        error={statsError}
        onRetry={refetchStats}
      />

      <TasksFiltersBar
        organizationId={effectiveOrganizationId}
        onOrganizationChange={setOrganizationId}
        organizations={organizationsData?.items || []}
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        priorityFilter={priorityFilter}
        onPriorityFilterChange={setPriorityFilter}
        assigneeFilter={assigneeFilter}
        onAssigneeFilterChange={setAssigneeFilter}
        users={usersData?.items || []}
        onRefresh={refetch}
      />

      {changeStatusMutation.error && (
        <Alert variant="error" description={getApiErrorMessage(changeStatusMutation.error)} />
      )}

      {viewMode === 'list' ? (
        <TaskList
          tasks={data?.items || []}
          onViewTask={(id) => navigate(`/tasks/${id}`)}
        />
      ) : (
        <KanbanBoard
          columns={kanbanColumns}
          onTaskClick={handleTaskClick}
          onTaskMove={handleTaskMove}
          onAddTask={handleOpenCreate}
        />
      )}

      {data?.items?.length === 0 && (
        <EmptyState
          title={t('noTasksFound')}
          description={t('searchPlaceholder')}
          actionLabel={t('refresh')}
          onAction={resetFilters}
        />
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t('overdueSection.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          {overdueError && (
            <div className="space-y-2">
              <Alert variant="error" description={overdueError.message} />
              <Button variant="outline" size="sm" onClick={() => { void refetchOverdue(); }}>
                {t('refresh')}
              </Button>
            </div>
          )}
          {isOverdueLoading && (
            <div className="flex items-center justify-center py-6">
              <Spinner />
            </div>
          )}
          {!isOverdueLoading && overdueTasks && overdueTasks.length > 0 && (
            <TaskList tasks={overdueTasks} onViewTask={(id) => navigate(`/tasks/${id}`)} />
          )}
          {!isOverdueLoading && overdueTasks && overdueTasks.length === 0 && (
            <EmptyState title={t('overdueSection.noOverdue')} variant="minimal" />
          )}
        </CardContent>
      </Card>

      {effectiveOrganizationId && (
        <Modal
          open={isCreateModalOpen}
          onClose={handleCloseCreate}
          title={t('createTask')}
        >
          <TaskForm
            organizationId={effectiveOrganizationId}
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


