import { useCallback, useMemo, useState } from 'react';
import { TaskPriority, TaskStatus } from '../types';

type TaskViewMode = 'list' | 'board';

interface UseTasksPageStateParams {
  fallbackOrganizationId?: string;
}

export const useTasksPageState = ({ fallbackOrganizationId = '' }: UseTasksPageStateParams) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | ''>('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [organizationId, setOrganizationId] = useState('');
  const [viewMode, setViewMode] = useState<TaskViewMode>('list');

  const effectiveOrganizationId = useMemo(() => {
    return organizationId || fallbackOrganizationId;
  }, [organizationId, fallbackOrganizationId]);

  const resetFilters = useCallback(() => {
    setSearch('');
    setStatusFilter('');
    setPriorityFilter('');
    setAssigneeFilter('');
  }, []);

  return {
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    assigneeFilter,
    setAssigneeFilter,
    isCreateModalOpen,
    setIsCreateModalOpen,
    organizationId,
    setOrganizationId,
    effectiveOrganizationId,
    viewMode,
    setViewMode,
    resetFilters,
  };
};

export default useTasksPageState;