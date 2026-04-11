/**
 * Teams List Page
 */

import React, { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useTeams } from '../hooks';
import { TeamCard, TeamForm } from '../components';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Select from '../../../shared/components/ui/Select';
import Modal from '../../../shared/components/ui/Modal';
import DataState from '../../../shared/components/feedback/DataState';
import { useCreateTeam, useUnarchiveTeam } from '../hooks/useTeamMutations';
import { TeamStatus, type CreateTeamFormValues } from '../types';
import { useOrganizations } from '../../organizations/hooks';
import { createLocalizedCopy, createLocalizedOptions } from '@/shared/constants/list-localization';

const TeamsPage: React.FC = () => {
  const { t } = useTranslation('teams');
  const [search, setSearch] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<TeamStatus | ''>('');
  const [organizationId, setOrganizationId] = useState('');

  const { data: organizationsData } = useOrganizations({ pageSize: 50 });
  const effectiveOrganizationId = useMemo(
    () => organizationId || organizationsData?.items?.[0]?.id || '',
    [organizationId, organizationsData?.items]
  );

  const { data, isPending, error, refetch } = useTeams({
    search: search || undefined,
    organizationId: effectiveOrganizationId || undefined,
    status: statusFilter || undefined,
  });
  const createTeam = useCreateTeam();
  const isCreating = createTeam.isPending;
  const unarchiveTeam = useUnarchiveTeam();
  const isUnarchiving = unarchiveTeam.isPending;
  const copy = createLocalizedCopy(t, {
    title: 'pages.list.title',
    create: 'pages.list.create',
    selectOrganization: 'pages.list.selectOrganization',
    searchPlaceholder: 'pages.list.searchPlaceholder',
    allStatus: 'pages.list.allStatus',
    refresh: 'pages.list.refresh',
    empty: 'pages.list.empty',
  });
  const statusOptions = createLocalizedOptions<TeamStatus>(t, {
    [TeamStatus.Active]: 'pages.list.statusActive',
    [TeamStatus.Archived]: 'pages.list.statusArchived',
  });

  const handleCreate = useCallback(async (values: CreateTeamFormValues) => {
    await createTeam.mutateAsync(values);
    setIsCreateModalOpen(false);
    refetch();
  }, [createTeam, refetch]);

  const handleUnarchive = useCallback(async (teamId: string) => {
    await unarchiveTeam.mutateAsync(teamId);
    refetch();
  }, [unarchiveTeam, refetch]);

  return (
    <DataState
      isLoading={isPending}
      error={error}
      isEmpty={!data?.items || data.items.length === 0}
      onRetry={refetch}
      emptyTitle={copy.empty}
    >
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">{copy.title}</h1>
          <Button onClick={() => setIsCreateModalOpen(true)} disabled={!effectiveOrganizationId}>
            {copy.create}
          </Button>
        </div>

        <div className="flex items-center space-x-4">
          <Select value={effectiveOrganizationId} onChange={(e) => setOrganizationId(e.target.value)}>
            <option value="">{copy.selectOrganization}</option>
            {organizationsData?.items?.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))}
          </Select>
          <Input
            placeholder={copy.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-md"
          />
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as TeamStatus | '')}>
            <option value="">{copy.allStatus}</option>
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
          <Button variant="outline" onClick={() => refetch()}>
            {copy.refresh}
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

        {effectiveOrganizationId && (
          <Modal
            open={isCreateModalOpen}
            onClose={() => setIsCreateModalOpen(false)}
            title={copy.create}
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
    </DataState>
  );
};

export default TeamsPage;

