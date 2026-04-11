/**
 * Organizations List Page
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useOrganizations } from '../hooks';
import { OrganizationCard } from '../components';
import { DataState } from '../../../shared/components/feedback';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Modal from '../../../shared/components/ui/Modal';
import { OrganizationForm } from '../components';
import { useCreateOrganization } from '../hooks/useOrganizationMutations';
import type { CreateOrganizationFormValues } from '../types';
import { createLocalizedCopy } from '@/shared/constants/list-localization';

const OrganizationsPage: React.FC = () => {
  const { t } = useTranslation('organizations');
  const [search, setSearch] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const { data, isPending, error, refetch } = useOrganizations({ search: search || undefined });
  const createOrg = useCreateOrganization();
  const isCreating = createOrg.isPending;
  const copy = createLocalizedCopy(t, {
    title: 'pages.list.title',
    create: 'pages.list.create',
    searchPlaceholder: 'pages.list.searchPlaceholder',
    refresh: 'pages.list.refresh',
    empty: 'pages.list.empty',
  });

  const handleCreate = async (values: CreateOrganizationFormValues) => {
    await createOrg.mutateAsync(values);
    setIsCreateModalOpen(false);
    refetch();
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">{copy.title}</h1>
        <Button onClick={() => setIsCreateModalOpen(true)}>{copy.create}</Button>
      </div>

      <div className="flex items-center space-x-4">
        <Input
          placeholder={copy.searchPlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md"
        />
        <Button variant="outline" onClick={() => refetch()}>
          {copy.refresh}
        </Button>
      </div>

      <DataState
        isLoading={isPending}
        error={error}
        isEmpty={(data?.items?.length || 0) === 0}
        emptyTitle={copy.empty}
        onRetry={() => refetch()}
      >
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data?.items?.map((org) => (
            <OrganizationCard key={org.id} organization={org} />
          ))}
        </div>
      </DataState>

      <Modal
        open={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={copy.create}
      >
        <OrganizationForm onSubmit={handleCreate} isSubmitting={isCreating} apiError={createOrg.error ?? null} />
      </Modal>
    </div>
  );
};

export default OrganizationsPage;

