/**
 * Team Detail Page
 */

import React from 'react';
import { useParams } from 'react-router-dom';
import { useTeam, useTeamMembers } from '../hooks';
import { TeamMemberList } from '../components';
import Alert from '../../../shared/components/ui/Alert';
import Spinner from '../../../shared/components/ui/Spinner';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import Badge from '../../../shared/components/ui/Badge';

const TeamDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const { data: team, isPending: teamLoading, error: teamError } = useTeam(id);
  const { data: membersData, isPending: membersLoading } = useTeamMembers(id);

  if (teamLoading) return <div className="p-6"><Spinner /></div>;
  if (teamError || !team) return <Alert variant="error" description={teamError?.message || 'Failed to load team'} />;

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl">{team.name}</CardTitle>
              {team.leadFirstName && team.leadLastName && (
                <p className="text-sm text-slate-600 mt-1">
                  Lead: {team.leadFirstName} {team.leadLastName}
                </p>
              )}
            </div>
            <Badge variant={team.status === 'Active' ? 'success' : 'default'}>
              {team.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {team.description && <p className="text-slate-700 mb-4">{team.description}</p>}
          <div className="flex gap-6 text-sm text-slate-600">
            <div>
              <span className="font-semibold">Members:</span> {team.memberCount || 0}
            </div>
            <div>
              <span className="font-semibold">Created:</span> {new Date(team.createdAt).toLocaleDateString()}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Team Members</CardTitle>
        </CardHeader>
        <CardContent>
          {membersLoading ? (
            <Spinner />
          ) : (
            <TeamMemberList members={membersData?.items || []} />
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TeamDetailPage;
