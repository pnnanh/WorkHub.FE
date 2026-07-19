import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { createMutationState, createPaginatedResponse, createQueryResult } from '@/test/builders/integration';
import { OrganizationMemberRole, OrganizationStatus } from '../../types';
import * as organizationHookModule from '../../hooks/useOrganization';
import * as organizationMembersHookModule from '../../hooks/useOrganizationMembers';
import * as organizationInvitationsHookModule from '../../hooks/useOrganizationInvitations';
import * as organizationStatsHookModule from '../../hooks/useOrganizationStatistics';
import * as orgGeneralFormHookModule from '../../hooks/useOrgGeneralForm';
import * as orgMembersActionsHookModule from '../../hooks/useOrgMembersActions';
import * as usersHooks from '@/modules/users/hooks';
import * as organizationMutationHooks from '../../hooks/useOrganizationMutations';
import OrganizationSettingsPage from '../OrganizationSettingsPage';

const mockNavigate = vi.fn();
const mockConfirm = vi.fn(async () => true);
const removeMemberMutate = vi.fn(async () => undefined);

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ id: 'org-1' }),
  };
});

vi.mock('@/shared/components/ui', async () => {
  const actual = await vi.importActual('@/shared/components/ui');
  return {
    ...actual,
    useDialog: () => ({ confirm: mockConfirm }),
  };
});

const renderPage = () => {
  return render(
    <BrowserRouter>
      <OrganizationSettingsPage />
    </BrowserRouter>
  );
};

describe('OrganizationSettingsPage Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.spyOn(organizationHookModule, 'default').mockReturnValue({
      data: {
        id: 'org-1',
        name: 'WorkHub',
        status: OrganizationStatus.Active,
        memberCount: 2,
        createdAt: '2026-04-11T00:00:00.000Z',
      },
      isLoading: false,
    } as unknown as ReturnType<typeof organizationHookModule.default>);

    vi.spyOn(organizationMembersHookModule, 'default').mockReturnValue(
      createQueryResult({
        data: createPaginatedResponse([
          {
            id: 'member-1',
            organizationId: 'org-1',
            userId: 'user-2',
            role: OrganizationMemberRole.Member,
            firstName: 'John',
            lastName: 'Member',
            email: 'john@example.com',
            joinedAt: '2026-04-11T00:00:00.000Z',
          },
        ]),
      }) as unknown as ReturnType<typeof organizationMembersHookModule.default>
    );

    vi.spyOn(organizationInvitationsHookModule, 'default').mockReturnValue({
      ...createQueryResult({ data: createPaginatedResponse([]) }),
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof organizationInvitationsHookModule.default>);

    vi.spyOn(organizationStatsHookModule, 'default').mockReturnValue(
      createQueryResult({
        data: {
          memberCount: 2,
          teamCount: 1,
          taskCount: 5,
          activeTaskCount: 2,
          completedTaskCount: 3,
          meetingCount: 4,
        },
      }) as unknown as ReturnType<typeof organizationStatsHookModule.default>
    );

    vi.spyOn(usersHooks, 'useUsers').mockReturnValue(
      createQueryResult({
        data: createPaginatedResponse([
          {
            id: 'user-3',
            firstName: 'Alice',
            lastName: 'Admin',
            email: 'alice@example.com',
          },
        ]),
      }) as unknown as ReturnType<typeof usersHooks.useUsers>
    );

    vi.spyOn(orgGeneralFormHookModule, 'useOrgGeneralForm').mockReturnValue({
      formData: {
        name: 'WorkHub',
        description: 'Org description',
        industry: 'Software',
      },
      setFormData: vi.fn(),
      syncFromOrg: vi.fn(),
      handleSubmit: vi.fn(async (event: React.FormEvent) => {
        event.preventDefault();
      }),
      isPending: false,
    });

    vi.spyOn(orgMembersActionsHookModule, 'useOrgMembersActions').mockReturnValue({
      inviteEmails: '',
      setInviteEmails: vi.fn(),
      inviteRole: OrganizationMemberRole.Member,
      setInviteRole: vi.fn(),
      newOwnerId: '',
      setNewOwnerId: vi.fn(),
      isInviting: false,
      isTransferring: false,
      addMemberUserId: '',
      setAddMemberUserId: vi.fn(),
      addMemberRole: OrganizationMemberRole.Member,
      setAddMemberRole: vi.fn(),
      isAddingMember: false,
      handleBulkInvite: vi.fn(),
      handleCancelInvite: vi.fn(),
      handleResendInvite: vi.fn(),
      handleAcceptInvite: vi.fn(),
      handleDeclineInvite: vi.fn(),
      handleTransferOwnership: vi.fn(),
      handleAddMember: vi.fn(),
    });

    vi.spyOn(organizationMutationHooks, 'useRemoveMember').mockReturnValue(
      createMutationState({ mutateAsync: removeMemberMutate }) as ReturnType<typeof organizationMutationHooks.useRemoveMember>
    );
  });

  it('renders settings header and general tab content', () => {
    renderPage();

    expect(screen.getByText('pages.settingsPage.title')).toBeInTheDocument();
    expect(screen.getByLabelText('pages.settingsPage.general.organizationName')).toBeInTheDocument();
  });

  it('switches to members tab and shows member management section', () => {
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: '👥 pages.settingsPage.tabs.members' }));

    expect(screen.getByRole('heading', { name: 'pages.settingsPage.members.title' })).toBeInTheDocument();
    expect(screen.getByText('John Member')).toBeInTheDocument();
  });

  it('confirms and removes a member from members tab', async () => {
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: '👥 pages.settingsPage.tabs.members' }));
    fireEvent.click(screen.getByRole('button', { name: 'memberList.remove' }));

    await waitFor(() => {
      expect(mockConfirm).toHaveBeenCalled();
      expect(removeMemberMutate).toHaveBeenCalledWith('user-2');
    });
  });
});
