import type { TeamsQueryParams, TeamMembersQueryParams } from '../types';

export const teamKeys = {
  all: () => ['teams'] as const,
  list: (params?: TeamsQueryParams) => ['teams', 'list', params ?? null] as const,
  search: (query: string) => ['teams', 'search', query] as const,
  detail: (id?: string) => ['teams', 'detail', id ?? null] as const,
  members: (teamId?: string, params?: TeamMembersQueryParams) =>
    ['teams', 'members', teamId ?? null, params ?? null] as const,
  statistics: (teamId?: string) => ['teams', 'statistics', teamId ?? null] as const,
};
