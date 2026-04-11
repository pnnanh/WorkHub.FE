/**
 * Organization Members List component
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import Table, { TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../shared/components/ui/Table';
import Badge from '../../../shared/components/ui/Badge';
import Button from '../../../shared/components/ui/Button';
import type { OrganizationMember, OrganizationMemberRole } from '../types';
import { formatLocaleDate } from '@/core/utils/date.utils';
import { createLocalizedCopy } from '@/shared/constants/list-localization';

const roleColor: Record<OrganizationMemberRole, 'success' | 'info' | 'default'> = {
  Owner: 'success',
  Admin: 'info',
  Member: 'default',
};

interface MemberListProps {
  members: OrganizationMember[];
  onRemove?: (userId: string) => void;
  isRemoving?: boolean;
}

const MemberList: React.FC<MemberListProps> = ({ members, onRemove, isRemoving }) => {
  const { t } = useTranslation('organizations');
  const copy = createLocalizedCopy(t, {
    nameColumn: 'memberList.columns.name',
    emailColumn: 'memberList.columns.email',
    roleColumn: 'memberList.columns.role',
    joinedColumn: 'memberList.columns.joined',
    actionsColumn: 'memberList.columns.actions',
    ownerRole: 'memberList.roles.owner',
    adminRole: 'memberList.roles.admin',
    memberRole: 'memberList.roles.member',
    unknown: 'memberList.unknown',
    notAvailable: 'memberList.notAvailable',
    remove: 'memberList.remove',
    empty: 'memberList.empty',
  });
  const roleLabels: Record<OrganizationMemberRole, string> = {
    Owner: copy.ownerRole,
    Admin: copy.adminRole,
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
                  {member.role !== 'Owner' && (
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

export default MemberList;

