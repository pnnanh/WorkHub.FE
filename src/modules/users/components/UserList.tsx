/**
 * Users list table with simple filtering
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import Table, { TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../shared/components/ui/Table';
import Badge from '../../../shared/components/ui/Badge';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Select from '../../../shared/components/ui/Select';
import { createLocalizedCopy, createLocalizedOptions } from '@/shared/constants/list-localization';
import type { UserListItem, UserStatus, UsersListFilterValues } from '../types';
import { formatLocaleDate } from '@/core/utils/date.utils';

const statusColor: Record<UserStatus, 'success' | 'warning' | 'default' | 'destructive'> = {
  Active: 'success',
  Pending: 'warning',
  Inactive: 'default',
  Suspended: 'destructive',
};

interface UserListProps {
  items: UserListItem[];
  isLoading?: boolean;
  filters: UsersListFilterValues;
  onFilterChange: (values: UsersListFilterValues) => void;
  onRefresh: () => void;
}

const UserList: React.FC<UserListProps> = ({ items, isLoading, filters, onFilterChange, onRefresh }) => {
  const { t } = useTranslation(['users', 'common']);
  const copy = createLocalizedCopy(t, {
    title: 'title',
    searchPlaceholder: 'list.searchPlaceholder',
    allStatus: 'list.allStatus',
    retry: 'common.retry',
    nameColumn: 'list.columns.name',
    emailColumn: 'detail.email',
    statusColumn: 'detail.status',
    createdColumn: 'list.columns.created',
    empty: 'noUsers',
  });
  const statusLabels = createLocalizedCopy<UserStatus>(t, {
    Active: 'list.status.active',
    Pending: 'list.status.pending',
    Inactive: 'list.status.inactive',
    Suspended: 'list.status.suspended',
  });
  const statusOptions = createLocalizedOptions<UserStatus>(t, {
    Active: 'list.status.active',
    Pending: 'list.status.pending',
    Inactive: 'list.status.inactive',
    Suspended: 'list.status.suspended',
  });

  const handleInput = (key: keyof UsersListFilterValues, value: string) => {
    onFilterChange({ ...filters, [key]: value });
  };

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-lg font-semibold text-foreground">{copy.title}</CardTitle>
        <div className="flex items-center space-x-2">
          <Input
            placeholder={copy.searchPlaceholder}
            value={filters.search || ''}
            onChange={(e) => handleInput('search', e.target.value)}
            className="w-56"
          />
          <Select
            value={filters.status || ''}
            onChange={(e) => handleInput('status', e.target.value)}
            className="w-36"
          >
            <option value="">{copy.allStatus}</option>
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
          <Button variant="secondary" onClick={onRefresh} isLoading={isLoading}>{copy.retry}</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{copy.nameColumn}</TableHead>
                <TableHead>{copy.emailColumn}</TableHead>
                <TableHead>{copy.statusColumn}</TableHead>
                <TableHead>{copy.createdColumn}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>{user.firstName} {user.lastName}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Badge variant={statusColor[user.status]}>{statusLabels[user.status]}</Badge>
                  </TableCell>
                  <TableCell>{formatLocaleDate(user.createdAt)}</TableCell>
                </TableRow>
              ))}
              {!isLoading && items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-sm text-muted-foreground">
                    {copy.empty}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};

export default UserList;

