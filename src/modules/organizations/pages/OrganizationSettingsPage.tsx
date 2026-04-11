/**
 * Organization Settings Page
 * Manage organization-specific settings, permissions, and configuration
 */

import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ROUTES, { buildRoute } from '../../../config/routes.config';
import { useRemoveMember } from '../hooks/useOrganizationMutations';
import useOrganization from '../hooks/useOrganization';
import useOrganizationMembers from '../hooks/useOrganizationMembers';
import useOrganizationInvitations from '../hooks/useOrganizationInvitations';
import useOrganizationStatistics from '../hooks/useOrganizationStatistics';
import { useOrgGeneralForm } from '../hooks/useOrgGeneralForm';
import { useOrgMembersActions } from '../hooks/useOrgMembersActions';
import {
  OrganizationBillingPanel,
  OrganizationGeneralSettingsForm,
  OrganizationIntegrationsPanel,
  OrganizationMembersSettings,
  OrganizationPermissionsPanel,
  OrganizationSettingsHeader,
} from '../components';
import { useUsers } from '../../users/hooks';
import { useDialog } from '@/shared/components/ui';
import { useState } from 'react';

type SettingsTab = 'general' | 'members' | 'permissions' | 'integrations' | 'billing';

const OrganizationSettingsPage: React.FC = () => {
  const { t } = useTranslation('organizations');
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { confirm } = useDialog();
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');

  const { data: organization, isLoading } = useOrganization(id);
  const removeMember = useRemoveMember(id);

  const { data: membersData, isLoading: membersLoading } = useOrganizationMembers(id, {
    pageSize: 50,
  });

  const { data: invitationsData, isLoading: invitationsLoading, refetch: refetchInvitations } =
    useOrganizationInvitations(id, { pageSize: 50 });

  const { data: statsData, isLoading: statsLoading } = useOrganizationStatistics(id);

  const { data: usersData } = useUsers({ pageSize: 50 });

  const generalForm = useOrgGeneralForm(id);
  const membersActions = useOrgMembersActions(id, refetchInvitations);

  useEffect(() => {
    if (organization) {
      generalForm.syncFromOrg(organization);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [organization]);

  const handleRemoveMember = async (userId: string) => {
    const isConfirmed = await confirm({
      description: t('pages.settingsPage.members.confirmRemove'),
      confirmLabel: t('memberList.remove'),
      variant: 'destructive',
    });

    if (isConfirmed) {
      await removeMember.mutateAsync(userId);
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
      <OrganizationSettingsHeader
        title={t('pages.settingsPage.title')}
        subtitle={t('pages.settingsPage.description', { name: organization.name })}
        backLabel={t('pages.settingsPage.backToOrganization', { name: organization.name })}
        onBack={() => navigate(buildRoute(ROUTES.ORGANIZATION_DETAIL, { id: id! }))}
      />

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
            <OrganizationGeneralSettingsForm generalForm={generalForm} />
          )}

          {activeTab === 'members' && (
            <OrganizationMembersSettings
              membersActions={membersActions}
              members={membersData?.items || []}
              invitations={invitationsData?.items || []}
              users={usersData?.items || []}
              isMembersLoading={membersLoading}
              isInvitationsLoading={invitationsLoading}
              isRemovingMember={removeMember.isPending}
              onRemoveMember={handleRemoveMember}
            />
          )}

          {activeTab === 'permissions' && (
            <OrganizationPermissionsPanel stats={statsData} isLoading={statsLoading} />
          )}

          {activeTab === 'integrations' && (
            <OrganizationIntegrationsPanel />
          )}

          {activeTab === 'billing' && (
            <OrganizationBillingPanel />
          )}
        </div>
      </div>
    </div>
  );
};

export default OrganizationSettingsPage;


