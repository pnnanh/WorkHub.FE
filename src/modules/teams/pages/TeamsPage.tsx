/**
 * Teams List Page
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useTeams } from '../hooks';
import { TeamCard, TeamForm } from '../components';
import Alert from '../../../shared/components/ui/Alert';
import Spinner from '../../../shared/components/ui/Spinner';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Select from '../../../shared/components/ui/Select';
import Modal from '../../../shared/components/ui/Modal';
import { useCreateTeam, useUnarchiveTeam } from '../hooks/useTeamMutations';
import { TeamStatus, type CreateTeamFormValues } from '../types';
import { useOrganizations } from '../../organizations/hooks';

const TeamsPage: React.FC = () => {
  const { t } = useTranslation('teams');
  const [search, setSearch] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<TeamStatus | ''>('');
  const [organizationId, setOrganizationId] = useState('');

  const { data: organizationsData } = useOrganizations({ pageSize: 50 });
  const effectiveOrganizationId = organizationId || organizationsData?.items?.[0]?.id || '';

  const { data, isPending, error, refetch } = useTeams({
    search: search || undefined,
    organizationId: effectiveOrganizationId || undefined,
    status: statusFilter || undefined,
  });
  const createTeam = useCreateTeam();
  const isCreating = createTeam.isPending;
  const unarchiveTeam = useUnarchiveTeam();
  const isUnarchiving = unarchiveTeam.isPending;

  const handleCreate = async (values: CreateTeamFormValues) => {
    await createTeam.mutateAsync(values);
    setIsCreateModalOpen(false);
    refetch();
  };

  const handleUnarchive = async (teamId: string) => {
    await unarchiveTeam.mutateAsync(teamId);
    refetch();
  };

  if (isPending) return <div className="p-6"><Spinner /></div>;
  if (error) return <Alert variant="error" description={error.message} />;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">{t('pages.list.title')}</h1>
        <Button onClick={() => setIsCreateModalOpen(true)} disabled={!effectiveOrganizationId}>
          {t('pages.list.create')}
        </Button>
      </div>

      <div className="flex items-center space-x-4">
        <Select value={effectiveOrganizationId} onChange={(e) => setOrganizationId(e.target.value)}>
          <option value="">{t('pages.list.selectOrganization')}</option>
          {organizationsData?.items?.map((org) => (
            <option key={org.id} value={org.id}>
              {org.name}
            </option>
          ))}
        </Select>
        <Input
          placeholder={t('pages.list.searchPlaceholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md"
        />
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as TeamStatus | '')}>
          <option value="">{t('pages.list.allStatus')}</option>
          <option value={TeamStatus.Active}>{t('pages.list.statusActive')}</option>
          <option value={TeamStatus.Archived}>{t('pages.list.statusArchived')}</option>
        </Select>
        <Button variant="outline" onClick={() => refetch()}>
          {t('pages.list.refresh')}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data?.items?.map((team) => (
          <TeamCard
            key={team.id}
            team={team}
            onUnarchive={handleUnarchive}
            isUnarchiving={isUnarchiving}
          />
        ))}
      </div>

      {data?.items?.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          {t('pages.list.empty')}
        </div>
      )}

      {effectiveOrganizationId && (
        <Modal
          open={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title={t('pages.list.create')}
        >
          <TeamForm
            organizationId={effectiveOrganizationId}
            onSubmit={handleCreate}
            isSubmitting={isCreating}
            apiError={createTeam.error ?? null}
          />
        </Modal>
      )}
    </div>
  );
};

export default TeamsPage;

