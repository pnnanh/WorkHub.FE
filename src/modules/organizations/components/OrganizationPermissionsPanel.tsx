import React from 'react';
import { useTranslation } from 'react-i18next';
import Spinner from '../../../shared/components/ui/Spinner';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import type { OrganizationStatistics } from '../types/organization.types';

interface OrganizationPermissionsPanelProps {
  stats?: OrganizationStatistics;
  isLoading: boolean;
}

const OrganizationPermissionsPanel: React.FC<OrganizationPermissionsPanelProps> = ({ stats, isLoading }) => {
  const { t } = useTranslation('organizations');

  return (
    <div>
      <h2 className="text-xl font-semibold text-foreground mb-4">{t('pages.settingsPage.permissions.title')}</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t('pages.settingsPage.permissions.organizationStatistics')}</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading && <Spinner />}
            {stats && (
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>{t('pages.settingsPage.permissions.members')}: {stats.memberCount}</div>
                <div>{t('pages.settingsPage.permissions.teams')}: {stats.teamCount}</div>
                <div>{t('pages.settingsPage.permissions.tasks')}: {stats.taskCount}</div>
                <div>{t('pages.settingsPage.permissions.activeTasks')}: {stats.activeTaskCount}</div>
                <div>{t('pages.settingsPage.permissions.completedTasks')}: {stats.completedTaskCount}</div>
                <div>{t('pages.settingsPage.permissions.meetings')}: {stats.meetingCount}</div>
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
  );
};

export default OrganizationPermissionsPanel;