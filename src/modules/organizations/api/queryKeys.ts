import type {
  InvitationsQueryParams,
  OrganizationMembersQueryParams,
  OrganizationsQueryParams,
} from '../types';

const toNullable = (value: string | number | undefined) => value ?? null;
const toNullableUnknown = (value: unknown) => {
  return typeof value === 'string' || typeof value === 'number' ? value : null;
};

export const organizationKeys = {
  all: () => ['organizations'] as const,
  list: (params?: OrganizationsQueryParams) =>
    [
      'organizations',
      'list',
      params?.search ?? '',
      toNullable(params?.status),
      toNullableUnknown(params?.pageNumber),
      toNullable(params?.pageSize),
    ] as const,
  detail: (organizationId?: string) => ['organizations', 'detail', organizationId ?? null] as const,
  members: (organizationId?: string, params?: OrganizationMembersQueryParams) =>
    [
      'organizations',
      'members',
      organizationId ?? null,
      params?.search ?? '',
      toNullable(params?.role),
      toNullableUnknown(params?.pageNumber),
      toNullable(params?.pageSize),
    ] as const,
  invitations: (organizationId?: string, params?: InvitationsQueryParams) =>
    [
      'organizations',
      'invitations',
      organizationId ?? null,
      toNullable(params?.status),
      toNullableUnknown(params?.pageNumber),
      toNullable(params?.pageSize),
    ] as const,
  statistics: (organizationId?: string) => ['organizations', 'statistics', organizationId ?? null] as const,
};
