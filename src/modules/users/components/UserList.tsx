/**
 * Users list table with simple filtering
 */

import React from 'react';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import Table, { TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../shared/components/ui/Table';
import Badge from '../../../shared/components/ui/Badge';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Select from '../../../shared/components/ui/Select';
import type { UserListItem, UserStatus, UsersListFilterValues } from '../types';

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
  const handleInput = (key: keyof UsersListFilterValues, value: string) => {
    onFilterChange({ ...filters, [key]: value });
  };

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-lg font-semibold text-foreground">Users</CardTitle>
        <div className="flex items-center space-x-2">
          <Input
            placeholder="Search name or email"
            value={filters.search || ''}
            onChange={(e) => handleInput('search', e.target.value)}
            className="w-56"
          />
          <Select
            value={filters.status || ''}
            onChange={(e) => handleInput('status', e.target.value)}
            className="w-36"
          >
            <option value="">All status</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Inactive">Inactive</option>
            <option value="Suspended">Suspended</option>
          </Select>
          <Button variant="secondary" onClick={onRefresh} isLoading={isLoading}>Refresh</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>{user.firstName} {user.lastName}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Badge variant={statusColor[user.status]}>{user.status}</Badge>
                  </TableCell>
                  <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
              {!isLoading && items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-sm text-muted-foreground">
                    No users found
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

