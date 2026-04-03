/**
 * Organizations List Page
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useOrganizations } from '../hooks';
import { OrganizationCard } from '../components';
import Alert from '../../../shared/components/ui/Alert';
import Spinner from '../../../shared/components/ui/Spinner';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Modal from '../../../shared/components/ui/Modal';
import { OrganizationForm } from '../components';
import { useCreateOrganization } from '../hooks/useOrganizationMutations';
import type { CreateOrganizationFormValues } from '../types';

const OrganizationsPage: React.FC = () => {
  const { t } = useTranslation('organizations');
  const [search, setSearch] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const { data, isPending, error, refetch } = useOrganizations({ search: search || undefined });
  const createOrg = useCreateOrganization();
  const isCreating = createOrg.isPending;

  const handleCreate = async (values: CreateOrganizationFormValues) => {
    await createOrg.mutateAsync(values);
    setIsCreateModalOpen(false);
    refetch();
  };

  if (isPending) return <div className="p-6"><Spinner /></div>;
  if (error) return <Alert variant="error" description={error.message} />;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">{t('pages.list.title')}</h1>
        <Button onClick={() => setIsCreateModalOpen(true)}>{t('pages.list.create')}</Button>
      </div>

      <div className="flex items-center space-x-4">
        <Input
          placeholder={t('pages.list.searchPlaceholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md"
        />
        <Button variant="outline" onClick={() => refetch()}>
          {t('pages.list.refresh')}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data?.items?.map((org) => (
          <OrganizationCard key={org.id} organization={org} />
        ))}
      </div>

      {data?.items?.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          {t('pages.list.empty')}
        </div>
      )}

      <Modal
        open={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={t('pages.list.create')}
      >
        <OrganizationForm onSubmit={handleCreate} isSubmitting={isCreating} apiError={createOrg.error ?? null} />
      </Modal>
    </div>
  );
};

export default OrganizationsPage;

