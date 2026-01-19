import { http, HttpResponse } from 'msw';
import type { AuditLog } from '@/modules/auditlog/types/auditlog.types';
import { AuditAction, EntityType } from '@/modules/auditlog/types/auditlog.types';
import { createErrorResponse, createPaginatedResponse, createSuccessResponse } from '../response-helpers';
import { API_PREFIX, getPaginationParams } from '../constants';

const mockAuditLogs: AuditLog[] = [
  {
    id: 'log-1',
    userId: 'user-1',
    userName: 'John Doe',
    action: AuditAction.Created,
    entityType: EntityType.Task,
    entityId: 'task-1',
    details: 'Created task "Implement user authentication"',
    ipAddress: '192.168.1.100',
    timestamp: new Date('2024-03-10T10:00:00').toISOString(),
  },
  {
    id: 'log-2',
    userId: 'user-1',
    userName: 'John Doe',
    action: AuditAction.Updated,
    entityType: EntityType.User,
    entityId: 'user-2',
    details: 'Updated user profile for Jane Smith',
    ipAddress: '192.168.1.100',
    timestamp: new Date('2024-03-10T11:30:00').toISOString(),
  },
  {
    id: 'log-3',
    userId: 'user-1',
    userName: 'John Doe',
    action: AuditAction.Deleted,
    entityType: EntityType.Organization,
    entityId: 'org-5',
    details: 'Deleted organization "Old Company"',
    ipAddress: '192.168.1.100',
    timestamp: new Date('2024-03-11T09:15:00').toISOString(),
  },
  {
    id: 'log-4',
    userId: 'user-2',
    userName: 'Jane Smith',
    action: AuditAction.Login,
    entityType: EntityType.User,
    entityId: 'user-2',
    details: 'User logged in successfully',
    ipAddress: '192.168.1.101',
    timestamp: new Date('2024-03-12T08:00:00').toISOString(),
  },
  {
    id: 'log-5',
    userId: 'user-2',
    userName: 'Jane Smith',
    action: AuditAction.Updated,
    entityType: EntityType.Task,
    entityId: 'task-1',
    details: 'Changed task status from "In Progress" to "Done"',
    ipAddress: '192.168.1.101',
    timestamp: new Date('2024-03-12T14:20:00').toISOString(),
  },
  {
    id: 'log-6',
    userId: 'user-1',
    userName: 'John Doe',
    action: AuditAction.Created,
    entityType: EntityType.Team,
    entityId: 'team-3',
    details: 'Created team "DevOps"',
    ipAddress: '192.168.1.100',
    timestamp: new Date('2024-03-13T10:45:00').toISOString(),
  },
];

const paginate = <T,>(items: T[], page: number, pageSize: number) => {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
};

const parseNumberParam = (value: string | null) => {
  if (value === null) {
    return null;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

export const auditLogHandlers = [
  http.get(`${API_PREFIX}/auditlog`, ({ request }) => {
    const url = new URL(request.url);
    const { page, pageSize } = getPaginationParams(url);
    const actionParam = parseNumberParam(url.searchParams.get('action'));
    const entityTypeParam = parseNumberParam(url.searchParams.get('entityType'));
    const userId = url.searchParams.get('userId');
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');

    let filteredLogs = [...mockAuditLogs];

    if (actionParam !== null) {
      filteredLogs = filteredLogs.filter((log) => log.action === actionParam);
    }

    if (entityTypeParam !== null) {
      filteredLogs = filteredLogs.filter((log) => log.entityType === entityTypeParam);
    }

    if (userId) {
      filteredLogs = filteredLogs.filter((log) => log.userId === userId);
    }

    if (startDate) {
      filteredLogs = filteredLogs.filter((log) => new Date(log.timestamp) >= new Date(startDate));
    }

    if (endDate) {
      filteredLogs = filteredLogs.filter((log) => new Date(log.timestamp) <= new Date(endDate));
    }

    const items = paginate(filteredLogs, page, pageSize);

    return HttpResponse.json(createPaginatedResponse(items, page, pageSize, filteredLogs.length));
  }),

  http.get(`${API_PREFIX}/auditlog/:id`, ({ params }) => {
    const log = mockAuditLogs.find((entry) => entry.id === params.id);

    if (!log) {
      return HttpResponse.json(createErrorResponse('Audit log entry not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    return HttpResponse.json(createSuccessResponse<AuditLog>(log));
  }),

  http.get(`${API_PREFIX}/auditlog/entity/:entityType/:entityId`, ({ params, request }) => {
    const url = new URL(request.url);
    const { page, pageSize } = getPaginationParams(url);
    const { entityType, entityId } = params as { [key: string]: string };
    const entityTypeValue = Number(entityType);

    const filteredLogs = mockAuditLogs.filter((log) => {
      const matchesEntity = log.entityId === entityId;
      const matchesType = Number.isNaN(entityTypeValue)
        ? `${log.entityType}` === entityType
        : log.entityType === entityTypeValue;
      return matchesEntity && matchesType;
    });

    const items = paginate(filteredLogs, page, pageSize);

    return HttpResponse.json(createPaginatedResponse(items, page, pageSize, filteredLogs.length));
  }),

  http.get(`${API_PREFIX}/auditlog/user/:userId`, ({ params, request }) => {
    const url = new URL(request.url);
    const { page, pageSize } = getPaginationParams(url);
    const filteredLogs = mockAuditLogs.filter((log) => log.userId === params.userId);
    const items = paginate(filteredLogs, page, pageSize);

    return HttpResponse.json(createPaginatedResponse(items, page, pageSize, filteredLogs.length));
  }),
];
