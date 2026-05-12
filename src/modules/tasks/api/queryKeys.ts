import type { TasksQueryParams } from '../types';

const toNullable = (value: unknown) => {
  return typeof value === 'string' || typeof value === 'number' ? value : null;
};

export const taskKeys = {
  all: () => ['tasks'] as const,
  lists: () => ['tasks', 'list'] as const,
  list: (params?: TasksQueryParams) =>
    [
      'tasks',
      'list',
      toNullable(params?.organizationId),
      toNullable(params?.teamId),
      toNullable(params?.assigneeId),
      toNullable(params?.status),
      toNullable(params?.priority),
      params?.search ?? '',
      toNullable(params?.dueDateFrom),
      toNullable(params?.dueDateTo),
      toNullable(params?.pageNumber),
      toNullable(params?.pageSize),
    ] as const,
  mine: (params?: TasksQueryParams) =>
    [
      'tasks',
      'my',
      toNullable(params?.organizationId),
      toNullable(params?.teamId),
      toNullable(params?.assigneeId),
      toNullable(params?.status),
      toNullable(params?.priority),
      params?.search ?? '',
      toNullable(params?.dueDateFrom),
      toNullable(params?.dueDateTo),
      toNullable(params?.pageNumber),
      toNullable(params?.pageSize),
    ] as const,
  detail: (taskId?: string) => ['tasks', 'detail', taskId ?? null] as const,
  comments: (taskId?: string) => ['tasks', 'comments', taskId ?? null] as const,
  labels: (taskId?: string) => ['tasks', 'labels', taskId ?? null] as const,
  history: (taskId?: string) => ['tasks', 'history', taskId ?? null] as const,
  attachments: (taskId?: string) => ['tasks', 'attachments', taskId ?? null] as const,
  blockers: (taskId?: string) => ['tasks', 'blockers', taskId ?? null] as const,
  statistics: (organizationId?: string, teamId?: string) =>
    ['tasks', 'statistics', organizationId ?? null, teamId ?? null] as const,
  overdue: () => ['tasks', 'overdue'] as const,
};
