import { http, HttpResponse } from 'msw';
import {
  type TaskDetails,
  type CreateTaskRequest,
  type UpdateTaskRequest,
  type AssignTaskRequest,
  type ChangeStatusRequest,
  TaskStatus,
  TaskPriority,
} from '@/modules/tasks/types/task.types';
import { createErrorResponse, createPaginatedResponse, createSuccessResponse } from '../response-helpers';
import { API_PREFIX, getPaginationParams } from '../constants';

type UpdateTaskPayload = Partial<UpdateTaskRequest> & Partial<ChangeStatusRequest>;

const mockTasks: TaskDetails[] = [
  {
    id: 'task-1',
    organizationId: 'org-1',
    teamId: 'team-1',
    title: 'Implement user authentication',
    description: 'Add JWT-based authentication system',
    status: TaskStatus.InProgress,
    priority: TaskPriority.High,
    creatorId: 'user-2',
    assigneeId: 'user-1',
    dueDate: new Date('2024-03-15').toISOString(),
    createdAt: new Date('2024-02-01').toISOString(),
    updatedAt: new Date('2024-02-10').toISOString(),
  },
  {
    id: 'task-2',
    organizationId: 'org-1',
    teamId: 'team-2',
    title: 'Design landing page',
    description: 'Create mockups for new landing page',
    status: TaskStatus.Done,
    priority: TaskPriority.Medium,
    creatorId: 'user-1',
    assigneeId: 'user-2',
    dueDate: new Date('2024-02-20').toISOString(),
    createdAt: new Date('2024-02-05').toISOString(),
    updatedAt: new Date('2024-02-18').toISOString(),
    completedAt: new Date('2024-02-18').toISOString(),
  },
  {
    id: 'task-3',
    organizationId: 'org-1',
    teamId: 'team-1',
    title: 'Write API documentation',
    description: 'Document all REST API endpoints',
    status: TaskStatus.ToDo,
    priority: TaskPriority.Low,
    creatorId: 'user-1',
    createdAt: new Date('2024-02-15').toISOString(),
    updatedAt: new Date('2024-02-15').toISOString(),
  },
];

const paginate = <T,>(items: T[], page: number, pageSize: number) => {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
};

const findTaskIndex = (id: string) => mockTasks.findIndex((task) => task.id === id);

export const taskHandlers = [
  http.get(`${API_PREFIX}/tasks`, ({ request }) => {
    const url = new URL(request.url);
    const { page, pageSize } = getPaginationParams(url);
    const statusParam = url.searchParams.get('status') as TaskStatus | null;
    const assigneeId = url.searchParams.get('assigneeId');
    const teamId = url.searchParams.get('teamId');

    let filteredTasks = [...mockTasks];

    if (statusParam && Object.values(TaskStatus).includes(statusParam)) {
      filteredTasks = filteredTasks.filter((task) => task.status === statusParam);
    }

    if (assigneeId) {
      filteredTasks = filteredTasks.filter((task) => task.assigneeId === assigneeId);
    }

    if (teamId) {
      filteredTasks = filteredTasks.filter((task) => task.teamId === teamId);
    }

    const items = paginate(filteredTasks, page, pageSize);

    return HttpResponse.json(createPaginatedResponse(items, page, pageSize, filteredTasks.length));
  }),

  http.get(`${API_PREFIX}/tasks/:id`, ({ params }) => {
    const task = mockTasks.find((t) => t.id === params.id);

    if (!task) {
      return HttpResponse.json(createErrorResponse('Task not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    return HttpResponse.json(createSuccessResponse<TaskDetails>(task));
  }),

  http.post(`${API_PREFIX}/tasks`, async ({ request }) => {
    const body = (await request.json()) as CreateTaskRequest;

    const newTask: TaskDetails = {
      id: `task-${Date.now()}`,
      organizationId: body.organizationId,
      teamId: body.teamId,
      title: body.title,
      description: body.description,
      status: TaskStatus.ToDo,
      priority: body.priority ?? TaskPriority.Medium,
      creatorId: 'user-1',
      assigneeId: body.assigneeId,
      dueDate: body.dueDate,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    mockTasks.push(newTask);

    return HttpResponse.json(createSuccessResponse<TaskDetails>(newTask), { status: 201 });
  }),

  http.put(`${API_PREFIX}/tasks/:id`, async ({ params, request }) => {
    const body = (await request.json()) as UpdateTaskPayload;
    const taskIndex = findTaskIndex(params.id as string);

    if (taskIndex === -1) {
      return HttpResponse.json(createErrorResponse('Task not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    const updatedTask: TaskDetails = {
      ...mockTasks[taskIndex],
      ...body,
      status: body.newStatus ?? mockTasks[taskIndex].status,
      updatedAt: new Date().toISOString(),
      completedAt:
        body.newStatus === TaskStatus.Done ? new Date().toISOString() : mockTasks[taskIndex].completedAt,
    };

    mockTasks[taskIndex] = updatedTask;

    return HttpResponse.json(createSuccessResponse<TaskDetails>(updatedTask));
  }),

  http.delete(`${API_PREFIX}/tasks/:id`, ({ params }) => {
    const taskIndex = findTaskIndex(params.id as string);

    if (taskIndex === -1) {
      return HttpResponse.json(createErrorResponse('Task not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    mockTasks.splice(taskIndex, 1);
    return HttpResponse.json(createSuccessResponse<void>(undefined));
  }),

  http.post(`${API_PREFIX}/tasks/:id/assign`, async ({ params, request }) => {
    const body = (await request.json()) as AssignTaskRequest;
    const taskIndex = findTaskIndex(params.id as string);

    if (taskIndex === -1) {
      return HttpResponse.json(createErrorResponse('Task not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    const updatedTask: TaskDetails = {
      ...mockTasks[taskIndex],
      assigneeId: body.assigneeId,
      updatedAt: new Date().toISOString(),
    };

    mockTasks[taskIndex] = updatedTask;

    return HttpResponse.json(createSuccessResponse<TaskDetails>(updatedTask));
  }),
];
