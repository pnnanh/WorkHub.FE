import { useState } from 'react';
import { AuditLogTable } from '../components/AuditLogTable';
import { AuditLogFilters } from '../components/AuditLogFilters';
import { AuditLogDetail } from '../components/AuditLogDetail';
import { useAuditLog } from '../hooks/useAuditLog';
import type { AuditLog, GetAuditLogsParams } from '../types/auditlog.types';

export const AuditLogPage = () => {
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [filters, setFilters] = useState<GetAuditLogsParams>({
    pageSize: 50,
    pageNumber: 1,
  });

  const { data: logsResponse, isLoading } = useAuditLog(filters);
  const logs = logsResponse?.value?.items || [];

  const handleFilterChange = (newFilters: Partial<GetAuditLogsParams>) => {
    setFilters({
      ...filters,
      ...newFilters,
      pageNumber: 1, // Reset to first page on filter change
    });
  };

  const handleRowClick = (log: AuditLog) => {
    setSelectedLog(log);
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>
        <p className="text-gray-600 mt-2">
          View all system activities and user actions
        </p>
      </div>

      {/* Filters */}
      <div className="mb-6">
        <AuditLogFilters onFilterChange={handleFilterChange} />
      </div>

      {/* Stats */}
      {logsResponse?.value && (
        <div className="mb-4 text-sm text-gray-600">
          Showing {logs.length} of {logsResponse.value.totalCount} logs
          {filters.action !== undefined && ' (filtered)'}
        </div>
      )}

      {/* Table */}
      <AuditLogTable
        logs={logs}
        onRowClick={handleRowClick}
        isLoading={isLoading}
      />

      {/* Detail Modal */}
      {selectedLog && (
        <AuditLogDetail
          log={selectedLog}
          isOpen={!!selectedLog}
          onClose={() => setSelectedLog(null)}
        />
      )}
    </div>
  );
};
