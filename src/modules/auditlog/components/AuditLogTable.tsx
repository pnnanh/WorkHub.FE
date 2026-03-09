import { Badge } from '@/shared/components/ui/Badge';
import { useTranslation } from 'react-i18next';
import type { AuditLog, AuditAction, EntityType } from '../types/auditlog.types';

interface AuditLogTableProps {
  logs: AuditLog[];
  onRowClick?: (log: AuditLog) => void;
  isLoading?: boolean;
}

export const AuditLogTable = ({ logs, onRowClick, isLoading }: AuditLogTableProps) => {
    const { t } = useTranslation('auditlog');

  const getActionLabel = (action: AuditAction): string => {
    const labels: Record<number, string> = {
      0: t('actions.created'),
      1: t('actions.updated'),
      2: t('actions.deleted'),
      3: t('actions.viewed'),
      4: t('actions.archived'),
      5: t('actions.restored'),
      6: t('actions.statusChanged'),
      7: t('actions.permissionChanged'),
      8: t('actions.memberAdded'),
      9: t('actions.memberRemoved'),
      10: t('actions.fileUploaded'),
      11: t('actions.fileDeleted'),
      12: t('actions.login'),
      13: t('actions.logout'),
      14: t('actions.passwordChanged'),
      99: t('actions.other'),
    };
    return labels[action] || t('actions.unknown');
  };

  const getEntityTypeLabel = (entityType: EntityType): string => {
    const labels: Record<number, string> = {
      0: t('entityTypes.user'),
      1: t('entityTypes.organization'),
      2: t('entityTypes.team'),
      3: t('entityTypes.task'),
      4: t('entityTypes.meeting'),
      5: t('entityTypes.chatRoom'),
      6: t('entityTypes.file'),
      7: t('entityTypes.calendarEvent'),
      8: t('entityTypes.notification'),
    };
    return labels[entityType] || t('entityTypes.unknown');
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
        <p className="text-muted-foreground">{t('loading')}</p>
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <span className="text-6xl mb-4">📋</span>
        <p className="text-lg">{t('noLogs')}</p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border" role="table" aria-label="Audit log entries">
          <thead className="bg-muted">
            <tr role="row">
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {t('table.timestamp')}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {t('table.user')}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {t('table.action')}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {t('table.entityType')}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {t('table.entity')}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {t('table.details')}
              </th>
            </tr>
          </thead>
          <tbody className="bg-card divide-y divide-border">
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
                className="hover:bg-muted cursor-pointer transition-colors"
                tabIndex={0}
                role="row"
                aria-label={`Audit log entry: ${getActionLabel(log.action)} on ${getEntityTypeLabel(log.entityType)}`}
              >
                <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                  {formatDateTime(log.timestamp)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                  {log.userName || t('unknownUser')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Badge color={getActionColor(log.action)}>
                    {getActionLabel(log.action)}
                  </Badge>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                  {getEntityTypeLabel(log.entityType)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                  {log.entityName || log.entityId}
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground max-w-xs truncate">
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

