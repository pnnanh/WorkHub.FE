/**
 * Organization Settings Page
 * Manage organization-specific settings, permissions, and configuration
 */

import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation('organizations');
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
    if (window.confirm(t('pages.settingsPage.members.confirmRemove'))) {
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
    { key: 'general', label: t('pages.settingsPage.tabs.general'), icon: '⚙️' },
    { key: 'members', label: t('pages.settingsPage.tabs.members'), icon: '👥' },
    { key: 'permissions', label: t('pages.settingsPage.tabs.permissions'), icon: '🔐' },
    { key: 'integrations', label: t('pages.settingsPage.tabs.integrations'), icon: '🔌' },
    { key: 'billing', label: t('pages.settingsPage.tabs.billing'), icon: '💳' },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">{t('pages.settingsPage.loading')}</p>
        </div>
      </div>
    );
  }

  if (!organization) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="text-red-800 font-semibold mb-2">{t('pages.settingsPage.notFoundTitle')}</h3>
          <button
            onClick={() => navigate(ROUTES.ORGANIZATIONS)}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            {t('pages.settingsPage.backToOrganizations')}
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
          className="flex items-center text-muted-foreground hover:text-foreground mb-4"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {t('pages.settingsPage.backToOrganization', { name: organization.name })}
        </button>
        <h1 className="text-3xl font-bold text-foreground">{t('pages.settingsPage.title')}</h1>
        <p className="text-muted-foreground mt-1">{t('pages.settingsPage.description', { name: organization.name })}</p>
      </div>

      {/* Tabs */}
      <div className="bg-card rounded-lg shadow-md overflow-hidden">
        <div className="border-b border-border">
          <nav className="flex -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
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
              <h2 className="text-xl font-semibold text-foreground mb-4">{t('pages.settingsPage.general.title')}</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    {t('pages.settingsPage.general.organizationName')}
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-ring"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    {t('pages.settingsPage.general.description')}
                  </label>
                  <textarea
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-ring"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    {t('pages.settingsPage.general.industry')}
                  </label>
                  <input
                    type="text"
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-ring"
                  />
                </div>
                <div className="flex justify-end pt-4">
                  <button
                    type="submit"
                    disabled={updateOrganization.isPending}
                    className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50"
                  >
                    {updateOrganization.isPending ? t('pages.settingsPage.general.saving') : t('pages.settingsPage.general.saveChanges')}
                  </button>
                </div>
              </div>
            </form>
          )}

          {activeTab === 'members' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-foreground">{t('pages.settingsPage.members.title')}</h2>
              </div>

              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>{t('pages.settingsPage.members.addMember')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Select value={addMemberUserId} onChange={(e) => setAddMemberUserId(e.target.value)}>
                    <option value="">{t('pages.settingsPage.members.selectUser')}</option>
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
                    <option value={OrganizationMemberRole.Member}>{t('pages.settingsPage.members.roleMember')}</option>
                    <option value={OrganizationMemberRole.Admin}>{t('pages.settingsPage.members.roleAdmin')}</option>
                  </Select>
                  <Button onClick={handleAddMember} disabled={!addMemberUserId} isLoading={isAddingMember}>
                    {t('pages.settingsPage.members.addMember')}
                  </Button>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 mb-6">
                <Card>
                  <CardHeader>
                    <CardTitle>{t('pages.settingsPage.members.inviteMembers')}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <label className="block text-sm font-medium text-foreground">{t('pages.settingsPage.members.emails')}</label>
                    <textarea
                      rows={4}
                      value={inviteEmails}
                      onChange={(e) => setInviteEmails(e.target.value)}
                      className="w-full rounded-md border border-border px-3 py-2 text-sm"
                      placeholder={t('pages.settingsPage.members.emailsPlaceholder')}
                    />
                    <label className="block text-sm font-medium text-foreground">{t('pages.settingsPage.members.role')}</label>
                    <Select
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as OrganizationMemberRole)}
                    >
                      <option value={OrganizationMemberRole.Member}>{t('pages.settingsPage.members.roleMember')}</option>
                      <option value={OrganizationMemberRole.Admin}>{t('pages.settingsPage.members.roleAdmin')}</option>
                    </Select>
                    <Button onClick={handleBulkInvite} isLoading={isInviting}>
                      {t('pages.settingsPage.members.sendInvites')}
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>{t('pages.settingsPage.members.transferOwnership')}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Select value={newOwnerId} onChange={(e) => setNewOwnerId(e.target.value)}>
                      <option value="">{t('pages.settingsPage.members.selectNewOwner')}</option>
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
                      {t('pages.settingsPage.members.transferOwnership')}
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
                <h3 className="text-lg font-semibold text-foreground mb-3">{t('pages.settingsPage.members.pendingInvitations')}</h3>
                {invitationsLoading ? (
                  <Spinner />
                ) : (
                  <div className="space-y-2">
                    {(invitationsData?.items || []).map((invite) => (
                      <div key={invite.id} className="flex items-center justify-between rounded-lg border px-4 py-3">
                        <div>
                          <div className="font-medium text-foreground">{invite.email}</div>
                          <div className="text-xs text-muted-foreground">{t('pages.settingsPage.members.inviteRole', { role: invite.role })}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="secondary" onClick={() => handleResendInvite(invite.id)}>
                            {t('pages.settingsPage.members.resend')}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handleCancelInvite(invite.id)}>
                            {t('pages.settingsPage.members.cancel')}
                          </Button>
                        </div>
                      </div>
                    ))}
                    {(invitationsData?.items || []).length === 0 && (
                      <div className="text-sm text-muted-foreground">{t('pages.settingsPage.members.noPendingInvitations')}</div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'permissions' && (
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-4">{t('pages.settingsPage.permissions.title')}</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>{t('pages.settingsPage.permissions.organizationStatistics')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {statsLoading && <Spinner />}
                    {statsData && (
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>{t('pages.settingsPage.permissions.members')}: {statsData.memberCount}</div>
                        <div>{t('pages.settingsPage.permissions.teams')}: {statsData.teamCount}</div>
                        <div>{t('pages.settingsPage.permissions.tasks')}: {statsData.taskCount}</div>
                        <div>{t('pages.settingsPage.permissions.activeTasks')}: {statsData.activeTaskCount}</div>
                        <div>{t('pages.settingsPage.permissions.completedTasks')}: {statsData.completedTaskCount}</div>
                        <div>{t('pages.settingsPage.permissions.meetings')}: {statsData.meetingCount}</div>
                      </div>
                    )}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>{t('pages.settingsPage.permissions.quickActions')}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm text-muted-foreground">
                    <div>{t('pages.settingsPage.permissions.quickActionInvite')}</div>
                    <div>{t('pages.settingsPage.permissions.quickActionGeneral')}</div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'integrations' && (
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-4">{t('pages.settingsPage.integrations.title')}</h2>
              <p className="text-muted-foreground mb-6">
                {t('pages.settingsPage.integrations.description')}
              </p>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>{t('pages.settingsPage.integrations.slackTitle')}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground">
                    <div>{t('pages.settingsPage.integrations.slackDescription')}</div>
                    <Button variant="secondary" disabled>
                      {t('pages.settingsPage.integrations.connect')}
                    </Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>{t('pages.settingsPage.integrations.googleCalendarTitle')}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground">
                    <div>{t('pages.settingsPage.integrations.googleCalendarDescription')}</div>
                    <Button variant="secondary" disabled>
                      {t('pages.settingsPage.integrations.connect')}
                    </Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>{t('pages.settingsPage.integrations.zoomTitle')}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground">
                    <div>{t('pages.settingsPage.integrations.zoomDescription')}</div>
                    <Button variant="secondary" disabled>
                      {t('pages.settingsPage.integrations.connect')}
                    </Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>{t('pages.settingsPage.integrations.webhookTitle')}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground">
                    <div>{t('pages.settingsPage.integrations.webhookDescription')}</div>
                    <Button variant="secondary" disabled>
                      {t('pages.settingsPage.integrations.configure')}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'billing' && (
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-4">{t('pages.settingsPage.billing.title')}</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>{t('pages.settingsPage.billing.currentPlan')}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground">
                    <div className="flex items-center justify-between">
                      <span>{t('pages.settingsPage.billing.plan')}</span>
                      <span className="font-semibold text-foreground">{t('pages.settingsPage.billing.business')}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>{t('pages.settingsPage.billing.seats')}</span>
                      <span className="font-semibold text-foreground">25</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>{t('pages.settingsPage.billing.renewal')}</span>
                      <span className="font-semibold text-foreground">{t('pages.settingsPage.billing.monthly')}</span>
                    </div>
                    <Button variant="secondary" disabled>
                      {t('pages.settingsPage.billing.managePlan')}
                    </Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>{t('pages.settingsPage.billing.paymentMethod')}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground">
                    <div>{t('pages.settingsPage.billing.noPaymentMethod')}</div>
                    <Button variant="secondary" disabled>
                      {t('pages.settingsPage.billing.addPaymentMethod')}
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>{t('pages.settingsPage.billing.invoices')}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  <div>{t('pages.settingsPage.billing.noInvoices')}</div>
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


