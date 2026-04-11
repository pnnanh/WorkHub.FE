/**
 * Team Detail Page
 */

import React from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTeam, useTeamMembers, useTeamStatistics } from '../hooks';
import { TeamMemberList } from '../components';
import Alert from '../../../shared/components/ui/Alert';
import Spinner from '../../../shared/components/ui/Spinner';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import Badge from '../../../shared/components/ui/Badge';
import Button from '../../../shared/components/ui/Button';
import Select from '../../../shared/components/ui/Select';
import { useUsers } from '../../users/hooks';
import { useAddTeamMember, useRemoveTeamMember, useTransferLead } from '../hooks/useTeamMutations';
import { formatLocaleDate } from '@/core/utils/date.utils';

const TeamDetailPage: React.FC = () => {
  const { t } = useTranslation('teams');
  const { id } = useParams<{ id: string }>();

  const { data: team, isPending: teamLoading, error: teamError } = useTeam(id);
  const { data: membersData, isPending: membersLoading } = useTeamMembers(id);
  const { data: statsData, isPending: statsLoading } = useTeamStatistics(id);
  const { data: usersData } = useUsers({ pageSize: 50 });
  const { mutateAsync: addMember, isPending: isAddingMember } = useAddTeamMember(id);
  const { mutateAsync: removeMember, isPending: isRemovingMember } = useRemoveTeamMember(id);
  const { mutateAsync: transferLead, isPending: isTransferring } = useTransferLead(id);

  const [selectedUserId, setSelectedUserId] = React.useState('');
  const [newLeadId, setNewLeadId] = React.useState('');

  if (teamLoading) return <div className="p-6"><Spinner /></div>;
  if (teamError || !team) return <Alert variant="error" description={teamError?.message || t('pages.detail.loadFailed')} />;

  const memberUserIds = new Set((membersData?.items || []).map((member) => member.userId));

  const handleAddMember = async () => {
    if (!selectedUserId) return;
    await addMember({ userId: selectedUserId });
    setSelectedUserId('');
  };

  const handleRemoveMember = async (userId: string) => {
    await removeMember(userId);
  };

  const handleTransferLead = async () => {
    if (!newLeadId) return;
    await transferLead({ newLeadId });
    setNewLeadId('');
  };

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl">{team.name}</CardTitle>
              {team.leadFirstName && team.leadLastName && (
                <p className="text-sm text-muted-foreground mt-1">
                  {t('pages.detail.lead')}: {team.leadFirstName} {team.leadLastName}
                </p>
              )}
            </div>
            <Badge variant={team.status === 'Active' ? 'success' : 'default'}>
              {team.status === 'Active' ? t('pages.list.statusActive') : t('pages.list.statusArchived')}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {team.description && <p className="text-foreground mb-4">{team.description}</p>}
          <div className="flex gap-6 text-sm text-muted-foreground">
            <div>
              <span className="font-semibold">{t('pages.detail.members')}:</span> {team.memberCount || 0}
            </div>
            <div>
              <span className="font-semibold">{t('pages.detail.created')}:</span> {formatLocaleDate(team.createdAt)}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('pages.detail.statistics')}</CardTitle>
        </CardHeader>
        <CardContent>
          {statsLoading && <Spinner />}
          {statsData && (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>{t('pages.detail.members')}: {statsData.memberCount ?? team.memberCount ?? 0}</div>
              <div>{t('pages.detail.activeTasks')}: {statsData.activeTasksCount ?? 0}</div>
              <div>{t('pages.detail.completedTasks')}: {statsData.completedTasksCount ?? 0}</div>
              <div>{t('pages.detail.overdueTasks')}: {statsData.overdueTasksCount ?? 0}</div>
              <div>{t('pages.detail.meetings')}: {statsData.meetingsCount ?? 0}</div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('pages.detail.manage')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <Select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
            >
              <option value="">{t('pages.detail.selectUserToAdd')}</option>
              {usersData?.items
                .filter((user) => !memberUserIds.has(user.id))
                .map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.firstName} {user.lastName} ({user.email})
                  </option>
                ))}
            </Select>
            <Button onClick={handleAddMember} disabled={!selectedUserId} isLoading={isAddingMember}>
              {t('pages.detail.addMember')}
            </Button>
          </div>
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <Select value={newLeadId} onChange={(e) => setNewLeadId(e.target.value)}>
              <option value="">{t('pages.detail.selectNewLead')}</option>
              {(membersData?.items || [])
                .filter((member) => member.role !== 'Lead')
                .map((member) => (
                  <option key={member.userId} value={member.userId}>
                    {member.firstName} {member.lastName} ({member.email})
                  </option>
                ))}
            </Select>
            <Button
              variant="secondary"
              onClick={handleTransferLead}
              disabled={!newLeadId}
              isLoading={isTransferring}
            >
              {t('pages.detail.transferLead')}
            </Button>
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
            <TeamMemberList
              members={membersData?.items || []}
              onRemove={handleRemoveMember}
              isRemoving={isRemovingMember}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TeamDetailPage;

