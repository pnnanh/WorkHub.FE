import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileUpload } from '../components/FileUpload';
import { FileList } from '../components/FileList';
import { FilePreview } from '../components/FilePreview';
import { Button } from '@/shared/components/ui/Button';
import Alert from '@/shared/components/ui/Alert';
import EmptyState from '@/shared/components/feedback/EmptyState';
import { useFiles } from '../hooks/useFiles';
import { FileType, FileMetadata, GetFilesParams } from '../types/file.types';
import Modal from '@/shared/components/ui/Modal';
import Input from '@/shared/components/ui/Input';
import Select from '@/shared/components/ui/Select';
import { FileVisibility } from '../types/file.types';
import { useFileShare } from '../hooks/useFileShare';
import { updateFileMetadata } from '../api/files.api';
import { useQueryClient } from '@tanstack/react-query';

interface FileBrowserProps {
  entityType?: string;
  entityId?: string;
  fileType?: FileType;
  showUpload?: boolean;
}

export const FileBrowser = ({
  entityType,
  entityId,
  fileType,
  showUpload = true,
}: FileBrowserProps) => {
    const { t } = useTranslation('files');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showUploadPanel, setShowUploadPanel] = useState(false);
  const [selectedFile, setSelectedFile] = useState<FileMetadata | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFile, setActiveFile] = useState<FileMetadata | null>(null);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isMetaOpen, setIsMetaOpen] = useState(false);
  const [shareUserIds, setShareUserIds] = useState('');
  const [sharePermissions, setSharePermissions] = useState('Read');
  const [metaDescription, setMetaDescription] = useState('');
  const [metaVisibility, setMetaVisibility] = useState<FileVisibility>(FileVisibility.Private);

  const { mutateAsync: shareFile, isPending: isSharing } = useFileShare();
  const queryClient = useQueryClient();

  const params: GetFilesParams = {
    entityType,
    entityId,
    fileType,
    search: searchQuery || undefined,
    pageSize: 50,
  };

  const { data: filesResponse, isLoading, error, refetch } = useFiles(params);
  const files = filesResponse?.value?.items || [];

  const handleFileClick = (file: FileMetadata) => {
    setSelectedFile(file);
  };

  const handleUploadComplete = () => {
    setShowUploadPanel(false);
    // Files will auto-refresh via React Query invalidation
  };

  const openShareModal = (file: FileMetadata) => {
    setActiveFile(file);
    setShareUserIds('');
    setSharePermissions('Read');
    setIsShareOpen(true);
  };

  const openMetaModal = (file: FileMetadata) => {
    setActiveFile(file);
    setMetaDescription(file.description || '');
    setMetaVisibility(file.visibility);
    setIsMetaOpen(true);
  };

  const handleShare = async () => {
    if (!activeFile) return;
    const userIds = shareUserIds
      .split(/[\n,;]+/)
      .map((id) => id.trim())
      .filter(Boolean);
    if (userIds.length === 0) return;

    await shareFile({ fileId: activeFile.id, userIds, permissions: sharePermissions });
    setIsShareOpen(false);
  };

  const handleSaveMetadata = async () => {
    if (!activeFile) return;
    await updateFileMetadata(activeFile.id, {
      description: metaDescription,
      visibility: metaVisibility,
    });
    await queryClient.invalidateQueries({ queryKey: ['files'] });
    setIsMetaOpen(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">{t('search.searching')}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Alert variant="error" description={t('errors.loadFiles')} />
        <Button variant="outline" onClick={() => refetch()}>
          {t('actions.retry')}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder={t('search.placeholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full max-w-md px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex border border-border rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-2 text-sm ${viewMode === 'grid'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card text-foreground hover:bg-accent'
                }`}
            >
              {t('viewMode.grid')}
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-2 text-sm border-l ${viewMode === 'list'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card text-foreground hover:bg-accent'
                }`}
            >
              {t('viewMode.list')}
            </button>
          </div>

          {/* Upload Button */}
          {showUpload && (
            <Button onClick={() => setShowUploadPanel(!showUploadPanel)}>
              {showUploadPanel ? t('actions.close') : t('actions.upload')}
            </Button>
          )}
        </div>
      </div>

      {/* Upload Panel */}
      {showUploadPanel && showUpload && (
        <FileUpload
          entityType={entityType}
          entityId={entityId}
          onUploadComplete={handleUploadComplete}
        />
      )}

      {/* Files List */}
      {files.length === 0 ? (
        <EmptyState
          title={searchQuery ? t('search.noResults') : t('noFiles')}
          description={searchQuery ? t('search.placeholder') : t('browseFiles')}
          actionLabel={showUpload ? t('actions.upload') : undefined}
          onAction={showUpload ? () => setShowUploadPanel(true) : undefined}
        />
      ) : (
        <FileList
          files={files}
          onFileClick={handleFileClick}
          viewMode={viewMode}
          onShare={(file) => openShareModal(file)}
          onEditMetadata={(file) => openMetaModal(file)}
        />
      )}

      {/* File Preview Modal */}
      {selectedFile && (
        <FilePreview
          file={selectedFile}
          isOpen={!!selectedFile}
          onClose={() => setSelectedFile(null)}
        />
      )}

      <Modal
        open={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        title={t('share.title')}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setIsShareOpen(false)}>
              {t('actions.cancel')}
            </Button>
            <Button onClick={handleShare} isLoading={isSharing}>
              {t('share.shareButton')}
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">{t('share.invitePeople')}</label>
            <Input
              placeholder={t('share.emailPlaceholder')}
              value={shareUserIds}
              onChange={(e) => setShareUserIds(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">{t('share.linkSettings')}</label>
            <Select value={sharePermissions} onChange={(e) => setSharePermissions(e.target.value)}>
              <option value="Read">Read</option>
              <option value="Edit">Edit</option>
            </Select>
          </div>
        </div>
      </Modal>

      <Modal
        open={isMetaOpen}
        onClose={() => setIsMetaOpen(false)}
        title={t('metadata.title')}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setIsMetaOpen(false)}>
              {t('actions.cancel')}
            </Button>
            <Button onClick={handleSaveMetadata}>
              {t('actions.save')}
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">{t('metadata.description')}</label>
            <Input
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              placeholder={t('metadata.descriptionPlaceholder')}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">{t('metadata.visibility')}</label>
            <Select
              value={metaVisibility}
              onChange={(e) => setMetaVisibility(Number(e.target.value) as FileVisibility)}
            >
              <option value={FileVisibility.Private}>{t('visibility.private')}</option>
              <option value={FileVisibility.Team}>{t('visibility.shared')}</option>
              <option value={FileVisibility.Organization}>{t('visibility.shared')}</option>
              <option value={FileVisibility.Public}>{t('visibility.public')}</option>
            </Select>
          </div>
        </div>
      </Modal>
    </div>
  );
};


