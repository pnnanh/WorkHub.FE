import { Button } from '@/shared/components/ui/Button';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/components/ui/Badge';
import type { AuditLog, AuditAction, EntityType } from '../types/auditlog.types';
import { formatLocaleDateTime } from '@/core/utils/date.utils';

interface AuditLogDetailProps {
  log: AuditLog;
  isOpen: boolean;
  onClose: () => void;
}

export const AuditLogDetail = ({ log, isOpen, onClose }: AuditLogDetailProps) => {
    const { t } = useTranslation('auditlog');

  if (!isOpen) return null;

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
    if (action === 0 || action === 5) return 'green';
    if (action === 1 || action === 6) return 'blue';
    if (action === 2 || action === 11) return 'red';
    if (action === 4) return 'yellow';
    return 'gray';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      onClick={onClose}
    >
      <div
        className="bg-card rounded-lg max-w-2xl w-full m-4 max-h-[90vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-foreground">{t('detail.title')}</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Action & Entity Type */}
          <div className="flex items-center gap-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">{t('detail.action')}</p>
              <Badge color={getActionColor(log.action)} className="text-sm">
                {getActionLabel(log.action)}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">{t('detail.entityType')}</p>
              <Badge color="gray" className="text-sm">
                {getEntityTypeLabel(log.entityType)}
              </Badge>
            </div>
          </div>

          {/* Timestamp */}
          <div>
            <p className="text-sm text-muted-foreground mb-1">{t('detail.timestamp')}</p>
            <p className="text-base text-foreground">
              {formatLocaleDateTime(log.timestamp, {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </p>
          </div>

          {/* User */}
          <div>
            <p className="text-sm text-muted-foreground mb-1">{t('detail.user')}</p>
            <p className="text-base text-foreground">
              {log.userName || t('unknownUser')} <span className="text-muted-foreground text-sm">({log.userId})</span>
            </p>
          </div>

          {/* Entity */}
          <div>
            <p className="text-sm text-muted-foreground mb-1">{t('detail.entity')}</p>
            <p className="text-base text-foreground">
              {log.entityName || log.entityId}
            </p>
            <p className="text-sm text-muted-foreground mt-1">{t('detail.id', { id: log.entityId })}</p>
          </div>

          {/* Details */}
          {log.details && (
            <div>
              <p className="text-sm text-muted-foreground mb-1">{t('detail.details')}</p>
              <p className="text-base text-foreground whitespace-pre-wrap">{log.details}</p>
            </div>
          )}

          {/* Old Value / New Value */}
          {(log.oldValue || log.newValue) && (
            <div className="grid grid-cols-2 gap-4">
              {log.oldValue && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{t('detail.oldValue')}</p>
                  <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-foreground whitespace-pre-wrap">
                    {log.oldValue}
                  </div>
                </div>
              )}
              {log.newValue && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{t('detail.newValue')}</p>
                  <div className="p-3 bg-green-50 border border-green-200 rounded text-sm text-foreground whitespace-pre-wrap">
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
                <p className="text-sm text-muted-foreground mb-1">{t('detail.ipAddress')}</p>
                <p className="text-sm text-foreground">{log.ipAddress}</p>
              </div>
            )}
            {log.userAgent && (
              <div>
                <p className="text-sm text-muted-foreground mb-1">{t('detail.userAgent')}</p>
                <p className="text-sm text-foreground truncate" title={log.userAgent}>
                  {log.userAgent}
                </p>
              </div>
            )}
          </div>

          {/* Metadata */}
          {log.metadata && Object.keys(log.metadata).length > 0 && (
            <div>
              <p className="text-sm text-muted-foreground mb-2">{t('detail.metadata')}</p>
              <div className="p-3 bg-muted border border-border rounded">
                <pre className="text-xs text-foreground overflow-auto">
                  {JSON.stringify(log.metadata, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end p-6 border-t">
          <Button onClick={onClose}>{t('detail.close')}</Button>
        </div>
      </div>
    </div>
  );
};

