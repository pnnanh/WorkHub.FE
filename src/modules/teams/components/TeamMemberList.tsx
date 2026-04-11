/**
 * Team Members List component
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import Table, { TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../shared/components/ui/Table';
import Badge from '../../../shared/components/ui/Badge';
import Button from '../../../shared/components/ui/Button';
import type { TeamMember, TeamMemberRole } from '../types';
import { formatLocaleDate } from '@/core/utils/date.utils';
import { createLocalizedCopy } from '@/shared/constants/list-localization';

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
  const { t } = useTranslation('teams');
  const copy = createLocalizedCopy(t, {
    nameColumn: 'memberList.columns.name',
    emailColumn: 'memberList.columns.email',
    roleColumn: 'memberList.columns.role',
    joinedColumn: 'memberList.columns.joined',
    actionsColumn: 'memberList.columns.actions',
    leadRole: 'memberList.roles.lead',
    memberRole: 'memberList.roles.member',
    unknown: 'memberList.unknown',
    notAvailable: 'memberList.notAvailable',
    remove: 'memberList.remove',
    empty: 'memberList.empty',
  });
  const roleLabels: Record<TeamMemberRole, string> = {
    Lead: copy.leadRole,
    Member: copy.memberRole,
  };

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{copy.nameColumn}</TableHead>
            <TableHead>{copy.emailColumn}</TableHead>
            <TableHead>{copy.roleColumn}</TableHead>
            <TableHead>{copy.joinedColumn}</TableHead>
            {onRemove && <TableHead>{copy.actionsColumn}</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((member) => (
            <TableRow key={member.id}>
              <TableCell>
                {member.firstName && member.lastName
                  ? `${member.firstName} ${member.lastName}`
                  : copy.unknown}
              </TableCell>
              <TableCell>{member.email || copy.notAvailable}</TableCell>
              <TableCell>
                <Badge variant={roleColor[member.role]}>{roleLabels[member.role]}</Badge>
              </TableCell>
              <TableCell>{formatLocaleDate(member.joinedAt)}</TableCell>
              {onRemove && (
                <TableCell>
                  {member.role !== 'Lead' && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => onRemove(member.userId)}
                      isLoading={isRemoving}
                    >
                      {copy.remove}
                    </Button>
                  )}
                </TableCell>
              )}
            </TableRow>
          ))}
          {members.length === 0 && (
            <TableRow>
              <TableCell colSpan={onRemove ? 5 : 4} className="text-center text-sm text-muted-foreground">
                {copy.empty}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default TeamMemberList;

