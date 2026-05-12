/**
 * Organization Detail Page
 */

import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useOrganization, useOrganizationMembers } from '../hooks';
import { MemberList } from '../components';
import Alert from '../../../shared/components/ui/Alert';
import Spinner from '../../../shared/components/ui/Spinner';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import Badge from '../../../shared/components/ui/Badge';
import { formatLocaleDate } from '@/core/utils/date.utils';
import { useUserStore } from '@/store/userStore';

const OrganizationPage: React.FC = () => {
  const { t } = useTranslation('organizations');
  const { id } = useParams<{ id: string }>();
  const setActiveOrganizationId = useUserStore((s) => s.setActiveOrganizationId);

  // Set the active org context when the user navigates to an org page
  useEffect(() => {
    if (id) setActiveOrganizationId(id);
  }, [id, setActiveOrganizationId]);

  const { data: org, isPending: orgLoading, error: orgError } = useOrganization(id);
  const { data: membersData, isPending: membersLoading } = useOrganizationMembers(id);

  if (orgLoading) return <div className="p-6"><Spinner /></div>;
  if (orgError || !org) return <Alert variant="error" description={orgError?.message || t('pages.detail.loadFailed')} />;

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl">{org.name}</CardTitle>
              {org.industry && <p className="text-sm text-muted-foreground mt-1">{org.industry}</p>}
            </div>
            <Badge variant={org.status === 'Active' ? 'success' : 'default'}>
              {org.status === 'Active' ? t('pages.list.statusActive') : t('pages.list.statusArchived')}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {org.description && <p className="text-foreground mb-4">{org.description}</p>}
          <div className="flex gap-6 text-sm text-muted-foreground">
            <div>
              <span className="font-semibold">{t('pages.detail.members')}:</span> {org.memberCount || 0}
            </div>
            <div>
              <span className="font-semibold">{t('pages.detail.created')}:</span> {formatLocaleDate(org.createdAt)}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('pages.detail.membersSectionTitle')}</CardTitle>
        </CardHeader>
        <CardContent>
          {membersLoading ? (
            <Spinner />
          ) : (
            <MemberList members={membersData?.items || []} />
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default OrganizationPage;

