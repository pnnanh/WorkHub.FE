/**
 * Team Card component
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import Badge from '../../../shared/components/ui/Badge';
import Button from '../../../shared/components/ui/Button';
import type { Team } from '../types';

interface TeamCardProps {
  team: Team;
}

const TeamCard: React.FC<TeamCardProps> = ({ team }) => {
  const navigate = useNavigate();

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg">{team.name}</CardTitle>
          <Badge variant={team.status === 'Active' ? 'success' : 'default'}>
            {team.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {team.description && (
          <p className="mb-3 text-sm text-slate-700 line-clamp-2">{team.description}</p>
        )}
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>{team.memberCount || 0} members</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/teams/${team.id}`)}
          >
            View Team
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default TeamCard;
