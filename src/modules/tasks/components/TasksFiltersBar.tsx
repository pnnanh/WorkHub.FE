import React from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Select from '../../../shared/components/ui/Select';
import { TaskPriority, TaskStatus } from '../types';
import type { UserListItem } from '../../users/types';
import type { Organization } from '../../organizations/types';

interface TasksFiltersBarProps {
  organizationId: string;
  onOrganizationChange: (value: string) => void;
  organizations: Organization[];
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: TaskStatus | '';
  onStatusFilterChange: (value: TaskStatus | '') => void;
  priorityFilter: TaskPriority | '';
  onPriorityFilterChange: (value: TaskPriority | '') => void;
  assigneeFilter: string;
  onAssigneeFilterChange: (value: string) => void;
  users: UserListItem[];
  onRefresh: () => void;
}

const TasksFiltersBar: React.FC<TasksFiltersBarProps> = ({
  organizationId,
  onOrganizationChange,
  organizations,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  assigneeFilter,
  onAssigneeFilterChange,
  users,
  onRefresh,
}) => {
  const { t } = useTranslation('tasks');

  return (
    <div className="flex items-center gap-4">
      <Select value={organizationId} onChange={(e) => onOrganizationChange(e.target.value)}>
        <option value="">{t('filters.selectOrganization')}</option>
        {organizations.map((org) => (
          <option key={org.id} value={org.id}>
            {org.name}
          </option>
        ))}
      </Select>
      <Input
        placeholder={t('searchPlaceholder')}
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className="max-w-md"
      />
      <Select value={statusFilter} onChange={(e) => onStatusFilterChange(e.target.value as TaskStatus | '')}>
        <option value="">{t('filters.allStatus')}</option>
        <option value={TaskStatus.ToDo}>{t('status.toDo')}</option>
        <option value={TaskStatus.InProgress}>{t('status.inProgress')}</option>
        <option value={TaskStatus.InReview}>{t('status.inReview')}</option>
        <option value={TaskStatus.Done}>{t('status.done')}</option>
      </Select>
      <Select value={priorityFilter} onChange={(e) => onPriorityFilterChange(e.target.value as TaskPriority | '')}>
        <option value="">{t('filters.allPriority')}</option>
        <option value={TaskPriority.Low}>{t('priority.low')}</option>
        <option value={TaskPriority.Medium}>{t('priority.medium')}</option>
        <option value={TaskPriority.High}>{t('priority.high')}</option>
        <option value={TaskPriority.Urgent}>{t('priority.urgent')}</option>
      </Select>
      <Select value={assigneeFilter} onChange={(e) => onAssigneeFilterChange(e.target.value)}>
        <option value="">{t('filters.allAssignees')}</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.firstName} {user.lastName} ({user.email})
          </option>
        ))}
      </Select>
      <Button variant="outline" onClick={onRefresh}>
        {t('refresh')}
      </Button>
    </div>
  );
};

export default TasksFiltersBar;