import { useState } from 'react';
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
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Filters</h3>
      
      <form aria-label="Audit log filters" onSubmit={(e) => { e.preventDefault(); handleApplyFilters(); }}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Action Filter */}
        <div>
          <label htmlFor="action-filter" className="block text-sm font-medium text-gray-700 mb-1">
            Action
          </label>
          <select
            id="action-filter"
            value={action}
            onChange={(e) => setAction(e.target.value === '' ? '' : Number(e.target.value) as AuditAction)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Filter by action type"
          >
            <option value="">All Actions</option>
            <option value={AuditAction.Created}>Created</option>
            <option value={AuditAction.Updated}>Updated</option>
            <option value={AuditAction.Deleted}>Deleted</option>
            <option value={AuditAction.Viewed}>Viewed</option>
            <option value={AuditAction.Archived}>Archived</option>
            <option value={AuditAction.Restored}>Restored</option>
            <option value={AuditAction.StatusChanged}>Status Changed</option>
            <option value={AuditAction.PermissionChanged}>Permission Changed</option>
            <option value={AuditAction.MemberAdded}>Member Added</option>
            <option value={AuditAction.MemberRemoved}>Member Removed</option>
            <option value={AuditAction.FileUploaded}>File Uploaded</option>
            <option value={AuditAction.FileDeleted}>File Deleted</option>
            <option value={AuditAction.Login}>Login</option>
            <option value={AuditAction.Logout}>Logout</option>
            <option value={AuditAction.PasswordChanged}>Password Changed</option>
          </select>
        </div>

        {/* Entity Type Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Entity Type
          </label>
          <select
            value={entityType}
            onChange={(e) => setEntityType(e.target.value === '' ? '' : Number(e.target.value) as EntityType)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Types</option>
            <option value={EntityType.User}>User</option>
            <option value={EntityType.Organization}>Organization</option>
            <option value={EntityType.Team}>Team</option>
            <option value={EntityType.Task}>Task</option>
            <option value={EntityType.Meeting}>Meeting</option>
            <option value={EntityType.ChatRoom}>Chat Room</option>
            <option value={EntityType.File}>File</option>
            <option value={EntityType.CalendarEvent}>Calendar Event</option>
            <option value={EntityType.Notification}>Notification</option>
          </select>
        </div>

        {/* User ID Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            User ID
          </label>
          <input
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="Enter user ID..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Start Date Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Date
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
            End Date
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
          Apply Filters
        </Button>
        <Button type="button" variant="outline" onClick={handleClearFilters}>
          Clear Filters
        </Button>
      </div>
    </div>
  );
};
