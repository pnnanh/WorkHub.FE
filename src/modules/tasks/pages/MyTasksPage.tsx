/**
 * My Tasks Page
 * Displays tasks assigned to the current user
 */

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { listTasks } from '../api/tasks.api';
import { useAuth } from '../../../core/hooks/useAuth';
import { Task, TaskStatus } from '../types/task.types';

const MyTasksPage: React.FC = () => {
  const { t } = useTranslation('tasks');
  const { user } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: ['tasks', 'my-tasks'],
    queryFn: () =>
      listTasks({
        assignedToId: user?.id,
        pageNumber: 1,
        pageSize: 50,
      }).then((res) => res.value),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">{t('pages.myTasks.loading')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="text-red-800 font-semibold mb-2">{t('pages.myTasks.errorTitle')}</h3>
          <p className="text-red-600">{t('pages.myTasks.errorDescription')}</p>
        </div>
      </div>
    );
  }

  const tasks = data?.items || [];
  const totalCount = data?.totalCount || 0;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">{t('pages.myTasks.title')}</h1>
        <p className="text-muted-foreground mt-1">
          {t('pages.myTasks.assignedCount', {
            count: totalCount,
            label: totalCount === 1 ? t('pages.myTasks.taskSingular') : t('pages.myTasks.taskPlural'),
          })}
        </p>
      </div>

      {/* Task Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-card rounded-lg shadow-md p-4">
          <div className="text-sm text-muted-foreground mb-1">{t('pages.myTasks.stats.total')}</div>
          <div className="text-2xl font-bold text-foreground">{totalCount}</div>
        </div>
        <div className="bg-card rounded-lg shadow-md p-4">
          <div className="text-sm text-muted-foreground mb-1">{t('pages.myTasks.stats.inProgress')}</div>
          <div className="text-2xl font-bold text-primary">
            {tasks.filter((t: Task) => t.status === TaskStatus.InProgress).length}
          </div>
        </div>
        <div className="bg-card rounded-lg shadow-md p-4">
          <div className="text-sm text-muted-foreground mb-1">{t('pages.myTasks.stats.completed')}</div>
          <div className="text-2xl font-bold text-green-600">
            {tasks.filter((t: Task) => t.status === TaskStatus.Done).length}
          </div>
        </div>
        <div className="bg-card rounded-lg shadow-md p-4">
          <div className="text-sm text-muted-foreground mb-1">{t('pages.myTasks.stats.toDo')}</div>
          <div className="text-2xl font-bold text-yellow-600">
            {tasks.filter((t: Task) => t.status === TaskStatus.ToDo).length}
          </div>
        </div>
      </div>

      {/* Task List */}
      {tasks.length > 0 ? (
        <div className="bg-card rounded-lg shadow-md overflow-hidden">
          <div className="divide-y divide-border">
            {tasks.map((task: Task) => (
              <div key={task.id} className="p-4 hover:bg-muted">
                <h3 className="text-lg font-medium text-foreground">{task.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                <div className="mt-2 flex items-center gap-4">
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                    task.status === TaskStatus.Done ? 'bg-green-100 text-green-800' :
                    task.status === TaskStatus.InProgress ? 'bg-primary/10 text-primary' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {task.status === TaskStatus.ToDo
                      ? t('status.toDo')
                      : task.status === TaskStatus.InProgress
                        ? t('status.inProgress')
                        : task.status === TaskStatus.InReview
                          ? t('status.inReview')
                          : task.status === TaskStatus.Done
                            ? t('status.done')
                            : t('status.cancelled')}
                  </span>
                  {task.priority && (
                    <span className="text-sm text-muted-foreground">{t('pages.myTasks.priority')}: {task.priority}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-card rounded-lg shadow-md p-8 text-center">
          <svg
            className="mx-auto h-12 w-12 text-muted-foreground mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h3 className="text-lg font-medium text-foreground mb-2">{t('pages.myTasks.emptyTitle')}</h3>
          <p className="text-muted-foreground">
            {t('pages.myTasks.emptyDescription')}
          </p>
        </div>
      )}
    </div>
  );
};

export default MyTasksPage;


