import { http, HttpResponse } from 'msw';
import { UserStatus, type UserProfile, type UpdateProfileRequest } from '@/modules/users/types/user.types';
import { createErrorResponse, createPaginatedResponse, createSuccessResponse } from '../response-helpers';
import { API_PREFIX, getPaginationParams } from '../constants';

const mockUsers: UserProfile[] = [
  {
    id: 'user-1',
    email: 'john.doe@example.com',
    firstName: 'John',
    lastName: 'Doe',
    status: UserStatus.Active,
    phoneNumber: '+1234567890',
    bio: 'Engineering lead focused on quality delivery.',
    createdAt: new Date('2024-01-01').toISOString(),
    updatedAt: new Date('2024-02-15').toISOString(),
  },
  {
    id: 'user-2',
    email: 'jane.smith@example.com',
    firstName: 'Jane',
    lastName: 'Smith',
    status: UserStatus.Active,
    phoneNumber: '+1234567891',
    bio: 'Marketing manager leading growth initiatives.',
    createdAt: new Date('2024-01-05').toISOString(),
    updatedAt: new Date('2024-02-10').toISOString(),
  },
  {
    id: 'user-3',
    email: 'bob.wilson@example.com',
    firstName: 'Bob',
    lastName: 'Wilson',
    status: UserStatus.Inactive,
    createdAt: new Date('2024-01-10').toISOString(),
    updatedAt: new Date('2024-01-10').toISOString(),
  },
];

const paginate = <T,>(items: T[], page: number, pageSize: number) => {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
};

const findUserIndex = (id: string) => mockUsers.findIndex((user) => user.id === id);

export const userHandlers = [
  http.get(`${API_PREFIX}/users`, ({ request }) => {
    const url = new URL(request.url);
    const { page, pageSize } = getPaginationParams(url);
    const search = url.searchParams.get('search');
    const statusParam = url.searchParams.get('status');

    let filteredUsers = [...mockUsers];

    if (search) {
      const query = search.toLowerCase();
      filteredUsers = filteredUsers.filter(
        (user) =>
          user.firstName.toLowerCase().includes(query) ||
          user.lastName.toLowerCase().includes(query) ||
          user.email.toLowerCase().includes(query)
      );
    }

    if (statusParam && Object.values(UserStatus).includes(statusParam as UserStatus)) {
      filteredUsers = filteredUsers.filter((user) => user.status === statusParam);
    }

    const items = paginate(filteredUsers, page, pageSize);

    return HttpResponse.json(createPaginatedResponse(items, page, pageSize, filteredUsers.length));
  }),

  http.get(`${API_PREFIX}/users/:id`, ({ params }) => {
    const user = mockUsers.find((u) => u.id === params.id);

    if (!user) {
      return HttpResponse.json(createErrorResponse('User not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    return HttpResponse.json(createSuccessResponse<UserProfile>(user));
  }),

  http.get(`${API_PREFIX}/users/me`, () => {
    return HttpResponse.json(createSuccessResponse<UserProfile>(mockUsers[0]));
  }),

  http.put(`${API_PREFIX}/users/:id`, async ({ params, request }) => {
    const body = (await request.json()) as UpdateProfileRequest;
    const userIndex = findUserIndex(params.id as string);

    if (userIndex === -1) {
      return HttpResponse.json(createErrorResponse('User not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    const updatedUser: UserProfile = {
      ...mockUsers[userIndex],
      ...body,
      updatedAt: new Date().toISOString(),
    };

    mockUsers[userIndex] = updatedUser;

    return HttpResponse.json(createSuccessResponse<UserProfile>(updatedUser));
  }),

  http.put(`${API_PREFIX}/users/me`, async ({ request }) => {
    const body = (await request.json()) as UpdateProfileRequest;
    const updatedUser: UserProfile = {
      ...mockUsers[0],
      ...body,
      updatedAt: new Date().toISOString(),
    };

    mockUsers[0] = updatedUser;

    return HttpResponse.json(createSuccessResponse<UserProfile>(updatedUser));
  }),

  http.delete(`${API_PREFIX}/users/:id`, ({ params }) => {
    const userIndex = findUserIndex(params.id as string);

    if (userIndex === -1) {
      return HttpResponse.json(createErrorResponse('User not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    mockUsers.splice(userIndex, 1);
    return HttpResponse.json(createSuccessResponse<void>(undefined));
  }),
];
