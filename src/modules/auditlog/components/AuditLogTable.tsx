import { Badge } from '@/shared/components/ui/Badge';
import type { AuditLog, AuditAction, EntityType } from '../types/auditlog.types';

interface AuditLogTableProps {
  logs: AuditLog[];
  onRowClick?: (log: AuditLog) => void;
  isLoading?: boolean;
}

export const AuditLogTable = ({ logs, onRowClick, isLoading }: AuditLogTableProps) => {
  const getActionLabel = (action: AuditAction): string => {
    const labels: Record<number, string> = {
      0: 'Created',
      1: 'Updated',
      2: 'Deleted',
      3: 'Viewed',
      4: 'Archived',
      5: 'Restored',
      6: 'Status Changed',
      7: 'Permission Changed',
      8: 'Member Added',
      9: 'Member Removed',
      10: 'File Uploaded',
      11: 'File Deleted',
      12: 'Login',
      13: 'Logout',
      14: 'Password Changed',
      99: 'Other',
    };
    return labels[action] || 'Unknown';
  };

  const getEntityTypeLabel = (entityType: EntityType): string => {
    const labels: Record<number, string> = {
      0: 'User',
      1: 'Organization',
      2: 'Team',
      3: 'Task',
      4: 'Meeting',
      5: 'Chat Room',
      6: 'File',
      7: 'Calendar Event',
      8: 'Notification',
    };
    return labels[entityType] || 'Unknown';
  };

  const getActionColor = (action: AuditAction): 'green' | 'blue' | 'red' | 'yellow' | 'gray' => {
    if (action === 0 || action === 5) return 'green'; // Created, Restored
    if (action === 1 || action === 6) return 'blue'; // Updated, Status Changed
    if (action === 2 || action === 11) return 'red'; // Deleted, File Deleted
    if (action === 4) return 'yellow'; // Archived
    return 'gray';
  };

  const formatDateTime = (dateStr: string): string => {
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">Loading audit logs...</p>
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-500">
        <span className="text-6xl mb-4">📋</span>
        <p className="text-lg">No audit logs found</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200" role="table" aria-label="Audit log entries">
          <thead className="bg-gray-50">
            <tr role="row">
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Timestamp
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                User
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Action
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Entity Type
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Entity
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Details
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {logs.map((log) => (
              <tr
                key={log.id}
                onClick={() => onRowClick?.(log)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onRowClick?.(log);
                  }
                }}
                className="hover:bg-gray-50 cursor-pointer transition-colors"
                tabIndex={0}
                role="row"
                aria-label={`Audit log entry: ${getActionLabel(log.action)} on ${getEntityTypeLabel(log.entityType)}`}
              >
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatDateTime(log.timestamp)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {log.userName || 'Unknown User'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Badge color={getActionColor(log.action)}>
                    {getActionLabel(log.action)}
                  </Badge>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {getEntityTypeLabel(log.entityType)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {log.entityName || log.entityId}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                  {log.details || '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
