import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/components/ui/Button';
import { AuditAction, EntityType } from '../types/auditlog.types';

interface AuditLogFiltersProps {
  onFilterChange: (filters: {
    action?: AuditAction;
    entityType?: EntityType;
    userId?: string;
    startDate?: string;
    endDate?: string;
  }) => void;
}

export const AuditLogFilters = ({ onFilterChange }: AuditLogFiltersProps) => {
    const { t } = useTranslation('auditlog');
  const [action, setAction] = useState<AuditAction | ''>('');
  const [entityType, setEntityType] = useState<EntityType | ''>('');
  const [userId, setUserId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleApplyFilters = () => {
    onFilterChange({
      action: action !== '' ? action : undefined,
      entityType: entityType !== '' ? entityType : undefined,
      userId: userId || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    });
  };

  const handleClearFilters = () => {
    setAction('');
    setEntityType('');
    setUserId('');
    setStartDate('');
    setEndDate('');
    onFilterChange({});
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">{t('filters.title')}</h3>
      
      <form aria-label="Audit log filters" onSubmit={(e) => { e.preventDefault(); handleApplyFilters(); }}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Action Filter */}
        <div>
          <label htmlFor="action-filter" className="block text-sm font-medium text-gray-700 mb-1">
            {t('filters.action')}
          </label>
          <select
            id="action-filter"
            value={action}
            onChange={(e) => setAction(e.target.value === '' ? '' : Number(e.target.value) as AuditAction)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Filter by action type"
          >
            <option value="">{t('filters.allActions')}</option>
            <option value={AuditAction.Created}>{t('actions.created')}</option>
            <option value={AuditAction.Updated}>{t('actions.updated')}</option>
            <option value={AuditAction.Deleted}>{t('actions.deleted')}</option>
            <option value={AuditAction.Viewed}>{t('actions.viewed')}</option>
            <option value={AuditAction.Archived}>{t('actions.archived')}</option>
            <option value={AuditAction.Restored}>{t('actions.restored')}</option>
            <option value={AuditAction.StatusChanged}>{t('actions.statusChanged')}</option>
            <option value={AuditAction.PermissionChanged}>{t('actions.permissionChanged')}</option>
            <option value={AuditAction.MemberAdded}>{t('actions.memberAdded')}</option>
            <option value={AuditAction.MemberRemoved}>{t('actions.memberRemoved')}</option>
            <option value={AuditAction.FileUploaded}>{t('actions.fileUploaded')}</option>
            <option value={AuditAction.FileDeleted}>{t('actions.fileDeleted')}</option>
            <option value={AuditAction.Login}>{t('actions.login')}</option>
            <option value={AuditAction.Logout}>{t('actions.logout')}</option>
            <option value={AuditAction.PasswordChanged}>{t('actions.passwordChanged')}</option>
          </select>
        </div>

        {/* Entity Type Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('filters.entityType')}
          </label>
          <select
            value={entityType}
            onChange={(e) => setEntityType(e.target.value === '' ? '' : Number(e.target.value) as EntityType)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">{t('filters.allTypes')}</option>
            <option value={EntityType.User}>{t('entityTypes.user')}</option>
            <option value={EntityType.Organization}>{t('entityTypes.organization')}</option>
            <option value={EntityType.Team}>{t('entityTypes.team')}</option>
            <option value={EntityType.Task}>{t('entityTypes.task')}</option>
            <option value={EntityType.Meeting}>{t('entityTypes.meeting')}</option>
            <option value={EntityType.ChatRoom}>{t('entityTypes.chatRoom')}</option>
            <option value={EntityType.File}>{t('entityTypes.file')}</option>
            <option value={EntityType.CalendarEvent}>{t('entityTypes.calendarEvent')}</option>
            <option value={EntityType.Notification}>{t('entityTypes.notification')}</option>
          </select>
        </div>

        {/* User ID Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('filters.userId')}
          </label>
          <input
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder={t('filters.userIdPlaceholder')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Start Date Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('filters.startDate')}
          </label>
          <input
            type="datetime-local"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* End Date Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('filters.endDate')}
          </label>
          <input
            type="datetime-local"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
      </form>

      {/* Action Buttons */}
      <div className="flex gap-2 mt-4">
        <Button type="button" onClick={handleApplyFilters}>
          {t('filters.apply')}
        </Button>
        <Button type="button" variant="outline" onClick={handleClearFilters}>
          {t('filters.clear')}
        </Button>
      </div>
    </div>
  );
};
