/**
 * Organization Settings Page
 * Manage organization-specific settings, permissions, and configuration
 */

import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getOrganization } from '../api/organizations.api';
import ROUTES, { buildRoute } from '../../../config/routes.config';
import { useUpdateOrganization, useRemoveMember } from '../hooks/useOrganizationMutations';
import { bulkInviteMembers, cancelInvitation, resendInvitation, transferOwnership, addOrganizationMember } from '../api/organizations.api';
import useOrganizationMembers from '../hooks/useOrganizationMembers';
import useOrganizationInvitations from '../hooks/useOrganizationInvitations';
import useOrganizationStatistics from '../hooks/useOrganizationStatistics';
import MemberList from '../components/MemberList';
import Spinner from '../../../shared/components/ui/Spinner';
import Button from '../../../shared/components/ui/Button';
import Select from '../../../shared/components/ui/Select';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import { OrganizationMemberRole } from '../types/organization.types';
import { useUsers } from '../../users/hooks';

type SettingsTab = 'general' | 'members' | 'permissions' | 'integrations' | 'billing';

const OrganizationSettingsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const updateOrganization = useUpdateOrganization(id);
  const removeMember = useRemoveMember(id);

  const { data: organization, isLoading } = useQuery({
    queryKey: ['organization', id],
    queryFn: () => getOrganization(id!).then((res) => res.value),
    enabled: !!id,
  });

  const { data: membersData, isLoading: membersLoading } = useOrganizationMembers(id, {
    pageSize: 50,
  });

  const { data: invitationsData, isLoading: invitationsLoading, refetch: refetchInvitations } =
    useOrganizationInvitations(id, { pageSize: 50 });

  const { data: statsData, isLoading: statsLoading } = useOrganizationStatistics(id);

  const { data: usersData } = useUsers({ pageSize: 50 });

  const handleRemoveMember = async (userId: string) => {
    if (window.confirm('Are you sure you want to remove this member?')) {
      await removeMember.mutateAsync(userId);
    }
  };

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    industry: '',
  });

  const [inviteEmails, setInviteEmails] = useState('');
  const [inviteRole, setInviteRole] = useState<OrganizationMemberRole>(OrganizationMemberRole.Member);
  const [newOwnerId, setNewOwnerId] = useState('');
  const [isInviting, setIsInviting] = useState(false);
  const [isTransferring, setIsTransferring] = useState(false);
  const [addMemberUserId, setAddMemberUserId] = useState('');
  const [addMemberRole, setAddMemberRole] = useState<OrganizationMemberRole>(OrganizationMemberRole.Member);
  const [isAddingMember, setIsAddingMember] = useState(false);

  // Sync state when data loads
  React.useEffect(() => {
    if (organization) {
      setFormData({
        name: organization.name || '',
        description: organization.description || '',
        industry: organization.industry || '',
      });
    }
  }, [organization]);

  const handleUpdateGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateOrganization.mutateAsync(formData);
    } catch (err) {
      console.error('Update failed:', err);
    }
  };

  const handleBulkInvite = async () => {
    if (!id) return;
    const emails = inviteEmails
      .split(/[\n,;]+/)
      .map((email) => email.trim())
      .filter(Boolean);
    if (emails.length === 0) return;

    try {
      setIsInviting(true);
      await bulkInviteMembers(id, { emails, role: inviteRole });
      setInviteEmails('');
      refetchInvitations();
    } catch (err) {
      console.error('Failed to invite members:', err);
    } finally {
      setIsInviting(false);
    }
  };

  const handleCancelInvite = async (inviteId: string) => {
    if (!id) return;
    await cancelInvitation(id, inviteId);
    refetchInvitations();
  };

  const handleResendInvite = async (inviteId: string) => {
    if (!id) return;
    await resendInvitation(id, inviteId);
  };

  const handleTransferOwnership = async () => {
    if (!id || !newOwnerId) return;
    try {
      setIsTransferring(true);
      await transferOwnership(id, { newOwnerId });
      setNewOwnerId('');
    } catch (err) {
      console.error('Failed to transfer ownership:', err);
    } finally {
      setIsTransferring(false);
    }
  };

  const handleAddMember = async () => {
    if (!id || !addMemberUserId) return;
    try {
      setIsAddingMember(true);
      await addOrganizationMember(id, { userId: addMemberUserId, role: addMemberRole });
      setAddMemberUserId('');
    } catch (err) {
      console.error('Failed to add member:', err);
    } finally {
      setIsAddingMember(false);
    }
  };

  const tabs: { key: SettingsTab; label: string; icon: string }[] = [
    { key: 'general', label: 'General', icon: '⚙️' },
    { key: 'members', label: 'Members', icon: '👥' },
    { key: 'permissions', label: 'Permissions', icon: '🔐' },
    { key: 'integrations', label: 'Integrations', icon: '🔌' },
    { key: 'billing', label: 'Billing', icon: '💳' },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  if (!organization) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="text-red-800 font-semibold mb-2">Organization Not Found</h3>
          <button
            onClick={() => navigate(ROUTES.ORGANIZATIONS)}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Back to Organizations
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate(buildRoute(ROUTES.ORGANIZATION_DETAIL, { id: id! }))}
          className="flex items-center text-gray-600 hover:text-gray-800 mb-4"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to {organization.name}
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Organization Settings</h1>
        <p className="text-gray-600 mt-1">Manage {organization.name}'s configuration and preferences</p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'general' && (
            <form onSubmit={handleUpdateGeneral}>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">General Settings</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Organization Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Industry
                  </label>
                  <input
                    type="text"
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="flex justify-end pt-4">
                  <button
                    type="submit"
                    disabled={updateOrganization.isPending}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    {updateOrganization.isPending ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {activeTab === 'members' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Member Management</h2>
              </div>

              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Add Member</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Select value={addMemberUserId} onChange={(e) => setAddMemberUserId(e.target.value)}>
                    <option value="">Select user</option>
                    {usersData?.items
                      .filter((userItem) =>
                        !(membersData?.items || []).some((member) => member.userId === userItem.id)
                      )
                      .map((userItem) => (
                        <option key={userItem.id} value={userItem.id}>
                          {userItem.firstName} {userItem.lastName} ({userItem.email})
                        </option>
                      ))}
                  </Select>
                  <Select value={addMemberRole} onChange={(e) => setAddMemberRole(e.target.value as OrganizationMemberRole)}>
                    <option value={OrganizationMemberRole.Member}>Member</option>
                    <option value={OrganizationMemberRole.Admin}>Admin</option>
                  </Select>
                  <Button onClick={handleAddMember} disabled={!addMemberUserId} isLoading={isAddingMember}>
                    Add Member
                  </Button>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 mb-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Invite Members</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <label className="block text-sm font-medium text-gray-700">Emails</label>
                    <textarea
                      rows={4}
                      value={inviteEmails}
                      onChange={(e) => setInviteEmails(e.target.value)}
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                      placeholder="Comma or newline separated emails"
                    />
                    <label className="block text-sm font-medium text-gray-700">Role</label>
                    <Select
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as OrganizationMemberRole)}
                    >
                      <option value={OrganizationMemberRole.Member}>Member</option>
                      <option value={OrganizationMemberRole.Admin}>Admin</option>
                    </Select>
                    <Button onClick={handleBulkInvite} isLoading={isInviting}>
                      Send Invites
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Transfer Ownership</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Select value={newOwnerId} onChange={(e) => setNewOwnerId(e.target.value)}>
                      <option value="">Select new owner</option>
                      {membersData?.items
                        .filter((member) => member.role !== OrganizationMemberRole.Owner)
                        .map((member) => (
                          <option key={member.userId} value={member.userId}>
                            {member.firstName} {member.lastName} ({member.email})
                          </option>
                        ))}
                    </Select>
                    <Button
                      variant="destructive"
                      onClick={handleTransferOwnership}
                      isLoading={isTransferring}
                      disabled={!newOwnerId}
                    >
                      Transfer Ownership
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {membersLoading ? (
                <div className="flex justify-center p-8">
                  <Spinner />
                </div>
              ) : (
                <MemberList
                  members={membersData?.items || []}
                  onRemove={handleRemoveMember}
                  isRemoving={removeMember.isPending}
                />
              )}

              <div className="mt-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Pending Invitations</h3>
                {invitationsLoading ? (
                  <Spinner />
                ) : (
                  <div className="space-y-2">
                    {(invitationsData?.items || []).map((invite) => (
                      <div key={invite.id} className="flex items-center justify-between rounded-lg border px-4 py-3">
                        <div>
                          <div className="font-medium text-gray-900">{invite.email}</div>
                          <div className="text-xs text-gray-500">Role: {invite.role}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="secondary" onClick={() => handleResendInvite(invite.id)}>
                            Resend
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handleCancelInvite(invite.id)}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ))}
                    {(invitationsData?.items || []).length === 0 && (
                      <div className="text-sm text-gray-500">No pending invitations.</div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'permissions' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Permissions & Roles</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Organization Statistics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {statsLoading && <Spinner />}
                    {statsData && (
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>Members: {statsData.memberCount}</div>
                        <div>Teams: {statsData.teamCount}</div>
                        <div>Tasks: {statsData.taskCount}</div>
                        <div>Active Tasks: {statsData.activeTaskCount}</div>
                        <div>Completed Tasks: {statsData.completedTaskCount}</div>
                        <div>Meetings: {statsData.meetingCount}</div>
                      </div>
                    )}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm text-gray-600">
                    <div>Use the Members tab to invite or transfer ownership.</div>
                    <div>Use the General tab to update organization details.</div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'integrations' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Integrations</h2>
              <p className="text-gray-600 mb-6">
                Connect third-party services to streamline workflows and keep your teams in sync.
              </p>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Slack</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-gray-600">
                    <div>Send task updates and mentions to Slack channels.</div>
                    <Button variant="secondary" disabled>
                      Connect
                    </Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Google Calendar</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-gray-600">
                    <div>Sync meetings and events with Google Calendar.</div>
                    <Button variant="secondary" disabled>
                      Connect
                    </Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Zoom</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-gray-600">
                    <div>Auto-generate meeting links and reminders.</div>
                    <Button variant="secondary" disabled>
                      Connect
                    </Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Webhook</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-gray-600">
                    <div>Push organization events to your custom endpoints.</div>
                    <Button variant="secondary" disabled>
                      Configure
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'billing' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Billing & Subscription</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Current Plan</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-gray-600">
                    <div className="flex items-center justify-between">
                      <span>Plan</span>
                      <span className="font-semibold text-gray-900">Business</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Seats</span>
                      <span className="font-semibold text-gray-900">25</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Renewal</span>
                      <span className="font-semibold text-gray-900">Monthly</span>
                    </div>
                    <Button variant="secondary" disabled>
                      Manage Plan
                    </Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Payment Method</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-gray-600">
                    <div>No payment method on file.</div>
                    <Button variant="secondary" disabled>
                      Add Payment Method
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Invoices</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-gray-600">
                  <div>No invoices available yet.</div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrganizationSettingsPage;
