/**
 * Users list page
 */

import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DataState } from '../../../shared/components/feedback';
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
  const { t } = useTranslation(['users', 'common']);
  const [filters, setFilters] = useState<UsersListFilterValues>(defaultFilters);

  const queryParams: UsersQueryParams = useMemo(() => ({
    search: filters.search || undefined,
    status: filters.status,
    pageNumber: filters.pageNumber,
    pageSize: filters.pageSize,
  }), [filters]);

  const { data, isPending, error, refetch } = useUsers(queryParams);

  return (
    <div className="p-6">
      <DataState
        isLoading={isPending}
        error={error}
        onRetry={() => refetch()}
        isEmpty={(data?.items?.length || 0) === 0 && !filters.search && !filters.status}
        emptyTitle={t('noUsers')}
        emptyDescription={t('title')}
        emptyActionLabel={t('common.retry')}
        onEmptyAction={() => refetch()}
        loadingFallback={
          <div className="space-y-4">
            <div className="h-12 animate-pulse rounded-xl bg-muted" />
            <div className="h-80 animate-pulse rounded-2xl bg-muted/80" />
          </div>
        }
      >
        <UserList
          items={data?.items || []}
          isLoading={isPending}
          filters={filters}
          onFilterChange={setFilters}
          onRefresh={() => refetch()}
        />
      </DataState>
    </div>
  );
};

export default UsersListPage;

