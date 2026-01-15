import { Button } from '@/shared/components/ui/Button';
import { Badge } from '@/shared/components/ui/Badge';
import type { AuditLog, AuditAction, EntityType } from '../types/auditlog.types';

interface AuditLogDetailProps {
  log: AuditLog;
  isOpen: boolean;
  onClose: () => void;
}

export const AuditLogDetail = ({ log, isOpen, onClose }: AuditLogDetailProps) => {
  if (!isOpen) return null;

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
    if (action === 0 || action === 5) return 'green';
    if (action === 1 || action === 6) return 'blue';
    if (action === 2 || action === 11) return 'red';
    if (action === 4) return 'yellow';
    return 'gray';
  };

  const formatDateTime = (dateStr: string): string => {
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg max-w-2xl w-full m-4 max-h-[90vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Audit Log Details</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Action & Entity Type */}
          <div className="flex items-center gap-4">
            <div>
              <p className="text-sm text-gray-500 mb-1">Action</p>
              <Badge color={getActionColor(log.action)} className="text-sm">
                {getActionLabel(log.action)}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Entity Type</p>
              <Badge color="gray" className="text-sm">
                {getEntityTypeLabel(log.entityType)}
              </Badge>
            </div>
          </div>

          {/* Timestamp */}
          <div>
            <p className="text-sm text-gray-500 mb-1">Timestamp</p>
            <p className="text-base text-gray-900">{formatDateTime(log.timestamp)}</p>
          </div>

          {/* User */}
          <div>
            <p className="text-sm text-gray-500 mb-1">User</p>
            <p className="text-base text-gray-900">
              {log.userName || 'Unknown User'} <span className="text-gray-500 text-sm">({log.userId})</span>
            </p>
          </div>

          {/* Entity */}
          <div>
            <p className="text-sm text-gray-500 mb-1">Entity</p>
            <p className="text-base text-gray-900">
              {log.entityName || log.entityId}
            </p>
            <p className="text-sm text-gray-500 mt-1">ID: {log.entityId}</p>
          </div>

          {/* Details */}
          {log.details && (
            <div>
              <p className="text-sm text-gray-500 mb-1">Details</p>
              <p className="text-base text-gray-900 whitespace-pre-wrap">{log.details}</p>
            </div>
          )}

          {/* Old Value / New Value */}
          {(log.oldValue || log.newValue) && (
            <div className="grid grid-cols-2 gap-4">
              {log.oldValue && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Old Value</p>
                  <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-gray-900 whitespace-pre-wrap">
                    {log.oldValue}
                  </div>
                </div>
              )}
              {log.newValue && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">New Value</p>
                  <div className="p-3 bg-green-50 border border-green-200 rounded text-sm text-gray-900 whitespace-pre-wrap">
                    {log.newValue}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* IP Address & User Agent */}
          <div className="grid grid-cols-2 gap-4">
            {log.ipAddress && (
              <div>
                <p className="text-sm text-gray-500 mb-1">IP Address</p>
                <p className="text-sm text-gray-900">{log.ipAddress}</p>
              </div>
            )}
            {log.userAgent && (
              <div>
                <p className="text-sm text-gray-500 mb-1">User Agent</p>
                <p className="text-sm text-gray-900 truncate" title={log.userAgent}>
                  {log.userAgent}
                </p>
              </div>
            )}
          </div>

          {/* Metadata */}
          {log.metadata && Object.keys(log.metadata).length > 0 && (
            <div>
              <p className="text-sm text-gray-500 mb-2">Additional Metadata</p>
              <div className="p-3 bg-gray-50 border border-gray-200 rounded">
                <pre className="text-xs text-gray-900 overflow-auto">
                  {JSON.stringify(log.metadata, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end p-6 border-t">
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
};
