import type { UsersQueryParams } from '../types';

export const userKeys = {
  all: () => ['users'] as const,
  list: (params?: UsersQueryParams) => ['users', 'list', params ?? null] as const,
  detail: (id?: string) => ['users', 'detail', id ?? null] as const,
  profile: (id?: string) => ['users', 'profile', id ?? null] as const,
  permissions: () => ['users', 'permissions'] as const,
  preferences: (userId?: string) => ['users', 'preferences', userId ?? null] as const,
};
