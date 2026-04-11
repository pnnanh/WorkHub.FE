import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileBrowser } from '../components/FileBrowser';
import { FileSidebar } from '../components/FileSidebar';
import { FileType } from '../types/file.types';
import { Button } from '@/shared/components/ui/Button';
import Alert from '@/shared/components/ui/Alert';
import Card, { CardContent, CardHeader, CardTitle } from '@/shared/components/ui/Card';
import { useFileStatistics } from '../hooks/useFileStatistics';

export const FilesPage = () => {
  const { t } = useTranslation('files');
  const [selectedType, setSelectedType] = useState<FileType | undefined>();
  const { data: stats, isLoading: statsLoading, error: statsError, refetch } = useFileStatistics();

  return (
    <div className="relative min-h-screen bg-background">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-[grid-slate-200/[0.04]] bg-size-[32px_32px] pointer-events-none" />
      <div className="absolute inset-0 bg-linear-to-t from-background to-transparent pointer-events-none" />

      <div className="relative max-w-400 mx-auto p-4 sm:p-6 lg:p-8">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-primary rounded-lg shadow-lg shadow-primary/20">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
            </div>
            <h1 className="text-4xl font-extrabold text-foreground tracking-tight">{t('cloudDrive')}</h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl">
            {t('accessManage')}
          </p>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>{t('storageOverview')}</CardTitle>
          </CardHeader>
          <CardContent>
            {statsError && (
              <div className="space-y-2">
                <Alert variant="error" description={statsError.message} />
                <Button variant="outline" size="sm" onClick={() => refetch()}>
                  {t('actions.retry')}
                </Button>
              </div>
            )}
            {statsLoading && (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                <div className="h-16 animate-pulse rounded-lg bg-muted" />
                <div className="h-16 animate-pulse rounded-lg bg-muted" />
                <div className="h-16 animate-pulse rounded-lg bg-muted" />
                <div className="h-16 animate-pulse rounded-lg bg-muted" />
                <div className="h-16 animate-pulse rounded-lg bg-muted" />
                <div className="h-16 animate-pulse rounded-lg bg-muted" />
              </div>
            )}
            {stats && (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                <div>
                  <div className="text-xs text-muted-foreground">{t('stats.totalFiles')}</div>
                  <div className="text-lg font-semibold text-foreground">{stats.totalFiles ?? 0}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">{t('stats.totalSize')}</div>
                  <div className="text-lg font-semibold text-foreground">
                    {stats.totalSizeBytes ? (stats.totalSizeBytes / (1024 * 1024)).toFixed(1) : '0.0'}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">{t('stats.recentUploads')}</div>
                  <div className="text-lg font-semibold text-foreground">{stats.recentUploads ?? 0}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">{t('stats.images')}</div>
                  <div className="text-lg font-semibold text-foreground">{stats.imagesCount ?? 0}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">{t('stats.documents')}</div>
                  <div className="text-lg font-semibold text-foreground">{stats.documentsCount ?? 0}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">{t('stats.videos')}</div>
                  <div className="text-lg font-semibold text-foreground">{stats.videosCount ?? 0}</div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="w-full lg:w-72 shrink-0">
            <div className="sticky top-8">
              <FileSidebar
                selectedType={selectedType}
                onSelectType={setSelectedType}
              />
            </div>
          </aside>

          <main className="flex-1 min-w-0 bg-card rounded-3xl shadow-xl shadow-border/50 border border-border overflow-hidden">
            <div className="p-1">
              <FileBrowser
                showUpload={true}
                fileType={selectedType}
              />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default FilesPage;


