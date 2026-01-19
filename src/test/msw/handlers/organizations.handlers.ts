import { http, HttpResponse } from 'msw';
import {
  type OrganizationDetails,
  type CreateOrganizationRequest,
  type UpdateOrganizationRequest,
  OrganizationStatus,
} from '@/modules/organizations/types/organization.types';
import { createErrorResponse, createPaginatedResponse, createSuccessResponse } from '../response-helpers';
import { API_PREFIX, getPaginationParams } from '../constants';

const mockOrganizations: OrganizationDetails[] = [
  {
    id: 'org-1',
    name: 'Acme Corporation',
    description: 'A leading company in innovation',
    status: OrganizationStatus.Active,
    memberCount: 25,
    createdAt: new Date('2024-01-01').toISOString(),
    updatedAt: new Date('2024-01-15').toISOString(),
  },
  {
    id: 'org-2',
    name: 'Tech Startup Inc',
    description: 'Building the future of software',
    status: OrganizationStatus.Active,
    memberCount: 12,
    createdAt: new Date('2024-02-01').toISOString(),
    updatedAt: new Date('2024-02-20').toISOString(),
  },
];

const paginate = <T,>(items: T[], page: number, pageSize: number) => {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
};

const findOrganizationIndex = (id: string) => mockOrganizations.findIndex((org) => org.id === id);

export const organizationHandlers = [
  http.get(`${API_PREFIX}/organizations`, ({ request }) => {
    const url = new URL(request.url);
    const { page, pageSize } = getPaginationParams(url);

    const items = paginate(mockOrganizations, page, pageSize);

    return HttpResponse.json(createPaginatedResponse(items, page, pageSize, mockOrganizations.length));
  }),

  http.get(`${API_PREFIX}/organizations/:id`, ({ params }) => {
    const organization = mockOrganizations.find((org) => org.id === params.id);

    if (!organization) {
      return HttpResponse.json(createErrorResponse('Organization not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    return HttpResponse.json(createSuccessResponse<OrganizationDetails>(organization));
  }),

  http.post(`${API_PREFIX}/organizations`, async ({ request }) => {
    const body = (await request.json()) as CreateOrganizationRequest;

    const newOrganization: OrganizationDetails = {
      id: `org-${Date.now()}`,
      name: body.name,
      description: body.description,
      industry: body.industry,
      logoUrl: body.logoUrl,
      status: OrganizationStatus.Active,
      memberCount: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    mockOrganizations.push(newOrganization);

    return HttpResponse.json(createSuccessResponse<OrganizationDetails>(newOrganization), { status: 201 });
  }),

  http.put(`${API_PREFIX}/organizations/:id`, async ({ params, request }) => {
    const body = (await request.json()) as UpdateOrganizationRequest;
    const orgIndex = findOrganizationIndex(params.id as string);

    if (orgIndex === -1) {
      return HttpResponse.json(createErrorResponse('Organization not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    const updatedOrganization: OrganizationDetails = {
      ...mockOrganizations[orgIndex],
      ...body,
      updatedAt: new Date().toISOString(),
    };

    mockOrganizations[orgIndex] = updatedOrganization;

    return HttpResponse.json(createSuccessResponse<OrganizationDetails>(updatedOrganization));
  }),

  http.delete(`${API_PREFIX}/organizations/:id`, ({ params }) => {
    const orgIndex = findOrganizationIndex(params.id as string);

    if (orgIndex === -1) {
      return HttpResponse.json(createErrorResponse('Organization not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    mockOrganizations.splice(orgIndex, 1);
    return HttpResponse.json(createSuccessResponse<void>(undefined));
  }),
];
