import { http, HttpResponse } from 'msw';
import {
  type TeamDetails,
  type CreateTeamRequest,
  type UpdateTeamRequest,
  type TeamMember,
  type AddTeamMemberRequest,
  TeamStatus,
  TeamMemberRole,
} from '@/modules/teams/types/team.types';
import { createErrorResponse, createPaginatedResponse, createSuccessResponse } from '../response-helpers';
import { API_PREFIX, getPaginationParams } from '../constants';

const mockTeams: TeamDetails[] = [
  {
    id: 'team-1',
    organizationId: 'org-1',
    name: 'Engineering',
    description: 'Software development team',
    leadId: 'user-1',
    status: TeamStatus.Active,
    memberCount: 8,
    createdAt: new Date('2024-01-05').toISOString(),
    updatedAt: new Date('2024-01-20').toISOString(),
  },
  {
    id: 'team-2',
    organizationId: 'org-1',
    name: 'Marketing',
    description: 'Marketing and growth team',
    leadId: 'user-2',
    status: TeamStatus.Active,
    memberCount: 5,
    createdAt: new Date('2024-01-10').toISOString(),
    updatedAt: new Date('2024-01-25').toISOString(),
  },
];

const mockTeamMembers: Record<string, TeamMember[]> = {
  'team-1': [
    {
      id: 'member-1',
      teamId: 'team-1',
      userId: 'user-1',
      role: TeamMemberRole.Lead,
      joinedAt: new Date('2024-01-05').toISOString(),
    },
    {
      id: 'member-2',
      teamId: 'team-1',
      userId: 'user-2',
      role: TeamMemberRole.Member,
      joinedAt: new Date('2024-01-06').toISOString(),
    },
  ],
  'team-2': [
    {
      id: 'member-3',
      teamId: 'team-2',
      userId: 'user-2',
      role: TeamMemberRole.Lead,
      joinedAt: new Date('2024-01-10').toISOString(),
    },
  ],
};

const paginate = <T,>(items: T[], page: number, pageSize: number) => {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
};

const findTeamIndex = (id: string) => mockTeams.findIndex((team) => team.id === id);

export const teamHandlers = [
  http.get(`${API_PREFIX}/teams`, ({ request }) => {
    const url = new URL(request.url);
    const { page, pageSize } = getPaginationParams(url);
    const organizationId = url.searchParams.get('organizationId');

    let filteredTeams = [...mockTeams];
    if (organizationId) {
      filteredTeams = filteredTeams.filter((team) => team.organizationId === organizationId);
    }

    const items = paginate(filteredTeams, page, pageSize);

    return HttpResponse.json(createPaginatedResponse(items, page, pageSize, filteredTeams.length));
  }),

  http.get(`${API_PREFIX}/teams/:id`, ({ params }) => {
    const team = mockTeams.find((t) => t.id === params.id);

    if (!team) {
      return HttpResponse.json(createErrorResponse('Team not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    return HttpResponse.json(createSuccessResponse<TeamDetails>(team));
  }),

  http.post(`${API_PREFIX}/teams`, async ({ request }) => {
    const body = (await request.json()) as CreateTeamRequest;

    const newTeam: TeamDetails = {
      id: `team-${Date.now()}`,
      name: body.name,
      description: body.description,
      organizationId: body.organizationId,
      leadId: body.leadId ?? 'user-1',
      status: TeamStatus.Active,
      memberCount: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    mockTeams.push(newTeam);

    return HttpResponse.json(createSuccessResponse<TeamDetails>(newTeam), { status: 201 });
  }),

  http.put(`${API_PREFIX}/teams/:id`, async ({ params, request }) => {
    const body = (await request.json()) as UpdateTeamRequest;
    const teamIndex = findTeamIndex(params.id as string);

    if (teamIndex === -1) {
      return HttpResponse.json(createErrorResponse('Team not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    const updatedTeam: TeamDetails = {
      ...mockTeams[teamIndex],
      ...body,
      updatedAt: new Date().toISOString(),
    };

    mockTeams[teamIndex] = updatedTeam;

    return HttpResponse.json(createSuccessResponse<TeamDetails>(updatedTeam));
  }),

  http.delete(`${API_PREFIX}/teams/:id`, ({ params }) => {
    const teamIndex = findTeamIndex(params.id as string);

    if (teamIndex === -1) {
      return HttpResponse.json(createErrorResponse('Team not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    mockTeams.splice(teamIndex, 1);
    return HttpResponse.json(createSuccessResponse<void>(undefined));
  }),

  http.get(`${API_PREFIX}/teams/:id/members`, ({ params, request }) => {
    const url = new URL(request.url);
    const { page, pageSize } = getPaginationParams(url);
    const members = mockTeamMembers[params.id as string] ?? [];
    const items = paginate(members, page, pageSize);

    return HttpResponse.json(createPaginatedResponse(items, page, pageSize, members.length));
  }),

  http.post(`${API_PREFIX}/teams/:id/members`, async ({ params, request }) => {
    const body = (await request.json()) as AddTeamMemberRequest;
    const teamId = params.id as string;

    const newMember: TeamMember = {
      id: `member-${Date.now()}`,
      teamId,
      userId: body.userId,
      role: TeamMemberRole.Member,
      joinedAt: new Date().toISOString(),
    };

    if (!mockTeamMembers[teamId]) {
      mockTeamMembers[teamId] = [];
    }

    mockTeamMembers[teamId].push(newMember);

    return HttpResponse.json(createSuccessResponse<TeamMember>(newMember), { status: 201 });
  }),

  http.delete(`${API_PREFIX}/teams/:teamId/members/:memberId`, ({ params }) => {
    const { teamId, memberId } = params as { [key: string]: string };
    const members = mockTeamMembers[teamId];

    if (!members) {
      return HttpResponse.json(createErrorResponse('Team not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    const memberIndex = members.findIndex((member) => member.id === memberId);

    if (memberIndex === -1) {
      return HttpResponse.json(createErrorResponse('Team member not found', 404, 'NOT_FOUND'), { status: 404 });
    }

    members.splice(memberIndex, 1);
    return HttpResponse.json(createSuccessResponse<void>(undefined));
  }),
];
