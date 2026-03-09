/**
 * Users list page
 */

import React, { useMemo, useState } from 'react';
import Alert from '../../../shared/components/ui/Alert';
import Spinner from '../../../shared/components/ui/Spinner';
import { UserList } from '../components';
import { useUsers } from '../hooks';
import type { UsersListFilterValues, UsersQueryParams } from '../types';

const defaultFilters: UsersListFilterValues = {
  search: '',
  status: undefined,
  pageNumber: 1,
  pageSize: 20,
};

const UsersListPage: React.FC = () => {
  const [filters, setFilters] = useState<UsersListFilterValues>(defaultFilters);

  const queryParams: UsersQueryParams = useMemo(() => ({
    search: filters.search || undefined,
    status: filters.status,
    pageNumber: filters.pageNumber,
    pageSize: filters.pageSize,
  }), [filters]);

  const { data, isPending, error, refetch } = useUsers(queryParams);

  if (isPending) return <div className="p-6"><Spinner /></div>;
  if (error) return <Alert variant="error" description={error.message} />;

  return (
    <div className="p-6">
      <UserList
        items={data?.items || []}
        isLoading={isPending}
        filters={filters}
        onFilterChange={setFilters}
        onRefresh={() => refetch()}
      />
    </div>
  );
};

export default UsersListPage;

