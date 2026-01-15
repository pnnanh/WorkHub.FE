/**
 * Teams List Page
 */

import React, { useState } from 'react';
import { useTeams } from '../hooks';
import { TeamCard, TeamForm } from '../components';
import Alert from '../../../shared/components/ui/Alert';
import Spinner from '../../../shared/components/ui/Spinner';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Modal from '../../../shared/components/ui/Modal';
import { useCreateTeam } from '../hooks/useTeamMutations';
import type { CreateTeamFormValues } from '../types';

const TeamsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  // TODO: Get organizationId from context or user selection
  const organizationId = ''; // Placeholder

  const { data, isPending, error, refetch } = useTeams({
    search: search || undefined,
    organizationId: organizationId || undefined,
  });
  const { mutateAsync: createTeam, isPending: isCreating } = useCreateTeam();

  const handleCreate = async (values: CreateTeamFormValues) => {
    await createTeam(values);
    setIsCreateModalOpen(false);
    refetch();
  };

  if (isPending) return <div className="p-6"><Spinner /></div>;
  if (error) return <Alert variant="error" description={error.message} />;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Teams</h1>
        <Button onClick={() => setIsCreateModalOpen(true)} disabled={!organizationId}>
          Create Team
        </Button>
      </div>

      <div className="flex items-center space-x-4">
        <Input
          placeholder="Search teams..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md"
        />
        <Button variant="outline" onClick={() => refetch()}>
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data?.items?.map((team) => (
          <TeamCard key={team.id} team={team} />
        ))}
      </div>

      {data?.items?.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          No teams found
        </div>
      )}

      {organizationId && (
        <Modal
          open={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Create Team"
        >
          <TeamForm
            organizationId={organizationId}
            onSubmit={handleCreate}
            isSubmitting={isCreating}
          />
        </Modal>
      )}
    </div>
  );
};

export default TeamsPage;
