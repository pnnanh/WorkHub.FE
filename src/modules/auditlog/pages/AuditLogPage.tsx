import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AuditLogTable } from '../components/AuditLogTable';
import { AuditLogFilters } from '../components/AuditLogFilters';
import { AuditLogDetail } from '../components/AuditLogDetail';
import { useAuditLog, useExportAuditLogs, useSearchAuditLogs } from '../hooks/useAuditLog';
import type { AuditLog, GetAuditLogsParams } from '../types/auditlog.types';
import { Button } from '@/shared/components/ui/Button';
import Input from '@/shared/components/ui/Input';

export const AuditLogPage = () => {
    const { t } = useTranslation('auditlog');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [filters, setFilters] = useState<GetAuditLogsParams>({
    pageSize: 50,
    pageNumber: 1,
  });
  const [searchQuery, setSearchQuery] = useState('');

  const listQuery = useAuditLog(filters);
  const searchQueryResult = useSearchAuditLogs({
    query: searchQuery.trim(),
    action: filters.action,
    entityType: filters.entityType,
    startDate: filters.startDate,
    endDate: filters.endDate,
    pageNumber: filters.pageNumber,
    pageSize: filters.pageSize,
  });
  const { mutateAsync: exportLogs, isPending: isExporting } = useExportAuditLogs();

  const isSearching = searchQuery.trim().length > 0;
  const logsResponse = isSearching ? searchQueryResult.data : listQuery.data;
  const logs = logsResponse?.value?.items || [];

  const handleFilterChange = (newFilters: Partial<GetAuditLogsParams>) => {
    setFilters({
      ...filters,
      ...newFilters,
      pageNumber: 1,
    });
  };

  const handleRowClick = (log: AuditLog) => {
    setSelectedLog(log);
  };

  const handleExport = async () => {
    try {
      const response = await exportLogs({
        query: searchQuery.trim() || '',
        action: filters.action,
        entityType: filters.entityType,
        startDate: filters.startDate,
        endDate: filters.endDate,
        pageNumber: filters.pageNumber,
        pageSize: filters.pageSize,
      });

      if (response.isSuccess && response.value) {
        const url = window.URL.createObjectURL(response.value);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `audit-log-${new Date().toISOString().split('T')[0]}.xlsx`);
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  return (
    <div className="relative min-h-screen bg-background">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-[grid-slate-200/[0.04]] bg-size-[32px_32px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-card rounded-xl shadow-lg border border-border">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h1 className="text-4xl font-extrabold text-foreground tracking-tight">{t('title')}</h1>
            </div>
            <p className="text-lg text-muted-foreground font-medium">
              {t('subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={handleExport}
              isLoading={isExporting}
              className="bg-card"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              {t('exportReport')}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <aside className="lg:col-span-1">
            <div className="sticky top-8">
              <AuditLogFilters onFilterChange={handleFilterChange} />
            </div>
          </aside>

          {/* Table Section */}
          <main className="lg:col-span-3 space-y-4">
            <div className="bg-card rounded-3xl shadow-xl shadow-border/50 border border-border overflow-hidden">
              <div className="px-6 py-4 border-b border-border bg-muted/50 flex items-center justify-between">
                <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">{t('activityFeed')}</h3>
                <div className="flex items-center gap-3">
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('searchPlaceholder')}
                    className="w-56"
                  />
                  {logsResponse?.value && (
                    <span className="text-xs font-bold text-muted-foreground">
                      {t('foundRecords', { count: logsResponse.value.totalCount })}
                    </span>
                  )}
                </div>
              </div>

              <AuditLogTable
                logs={logs}
                onRowClick={handleRowClick}
                isLoading={listQuery.isLoading || searchQueryResult.isLoading}
              />
            </div>

            <div className="flex items-center justify-between pt-4">
              <div className="text-xs text-muted-foreground font-medium italic">
                {t('showingLatest')}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      pageNumber: Math.max(1, (prev.pageNumber || 1) - 1),
                    }))
                  }
                >
                  {t('previous')}
                </Button>
                <span className="text-xs text-muted-foreground">
                  {t('page', { number: filters.pageNumber || 1 })}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      pageNumber: (prev.pageNumber || 1) + 1,
                    }))
                  }
                >
                  {t('next')}
                </Button>
              </div>
            </div>
          </main>
        </div>

        {/* Detail Modal */}
        {selectedLog && (
          <AuditLogDetail
            log={selectedLog}
            isOpen={!!selectedLog}
            onClose={() => setSelectedLog(null)}
          />
        )}
      </div>
    </div>
  );
};

export default AuditLogPage;


