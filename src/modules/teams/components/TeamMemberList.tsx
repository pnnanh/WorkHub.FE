/**
 * Team Members List component
 */

import React from 'react';
import Table, { TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../shared/components/ui/Table';
import Badge from '../../../shared/components/ui/Badge';
import Button from '../../../shared/components/ui/Button';
import type { TeamMember, TeamMemberRole } from '../types';

const roleColor: Record<TeamMemberRole, 'success' | 'default'> = {
  Lead: 'success',
  Member: 'default',
};

interface TeamMemberListProps {
  members: TeamMember[];
  onRemove?: (userId: string) => void;
  isRemoving?: boolean;
}

const TeamMemberList: React.FC<TeamMemberListProps> = ({ members, onRemove, isRemoving }) => {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Joined</TableHead>
            {onRemove && <TableHead>Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((member) => (
            <TableRow key={member.id}>
              <TableCell>
                {member.firstName && member.lastName
                  ? `${member.firstName} ${member.lastName}`
                  : 'Unknown'}
              </TableCell>
              <TableCell>{member.email || 'N/A'}</TableCell>
              <TableCell>
                <Badge variant={roleColor[member.role]}>{member.role}</Badge>
              </TableCell>
              <TableCell>{new Date(member.joinedAt).toLocaleDateString()}</TableCell>
              {onRemove && (
                <TableCell>
                  {member.role !== 'Lead' && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => onRemove(member.userId)}
                      isLoading={isRemoving}
                    >
                      Remove
                    </Button>
                  )}
                </TableCell>
              )}
            </TableRow>
          ))}
          {members.length === 0 && (
            <TableRow>
              <TableCell colSpan={onRemove ? 5 : 4} className="text-center text-sm text-muted-foreground">
                No members found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default TeamMemberList;

