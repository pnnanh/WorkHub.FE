import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileIcon } from './FileIcon';
import { Button } from '@/shared/components/ui/Button';
import { useFileMutations } from '../hooks/useFileUpload';
import { downloadFile } from '../api/files.api';
import type { FileMetadata } from '../types/file.types';

interface FileListProps {
  files: FileMetadata[];
  onFileClick?: (file: FileMetadata) => void;
  viewMode?: 'grid' | 'list';
  onShare?: (file: FileMetadata, event: React.MouseEvent) => void;
  onEditMetadata?: (file: FileMetadata, event: React.MouseEvent) => void;
}

export const FileList = ({ files, onFileClick, viewMode = 'grid', onShare, onEditMetadata }: FileListProps) => {
    const { t } = useTranslation('files');
  const { deleteFile, isDeleting } = useFileMutations();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${Math.round((bytes / Math.pow(k, i)) * 100) / 100} ${sizes[i]}`;
  };

  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleDownload = async (file: FileMetadata, e: React.MouseEvent) => {
    e.stopPropagation();
    
    try {
      const blob = await downloadFile(file.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.originalFileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const handleDelete = (fileId: string, e: React.MouseEvent) => {
    e.stopPropagation();

    if (window.confirm(t('confirmations.delete'))) {
      setDeletingId(fileId);
      deleteFile(fileId);
    }
  };

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <span className="text-6xl mb-4">📁</span>
        <p className="text-lg">{t('noFiles')}</p>
      </div>
    );
  }

  if (viewMode === 'grid') {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {files.map((file) => (
          <div
            key={file.id}
            onClick={() => onFileClick?.(file)}
            className="bg-card border border-border rounded-lg p-4 hover:shadow-lg transition-shadow cursor-pointer"
          >
            <div className="flex flex-col items-center">
              <FileIcon fileType={file.fileType} mimeType={file.mimeType} size="lg" />
              
              <p className="mt-3 text-sm font-medium text-foreground truncate w-full text-center">
                {file.originalFileName}
              </p>
              
              <p className="text-xs text-muted-foreground mt-1">
                {formatFileSize(file.fileSize)}
              </p>
              
              <p className="text-xs text-muted-foreground mt-1">
                {formatDate(file.uploadedAt)}
              </p>

              <div className="flex gap-2 mt-3 w-full">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => handleDownload(file, e)}
                  className="flex-1"
                >
                  {t('actions.download')}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => handleDelete(file.id, e)}
                  disabled={isDeleting && deletingId === file.id}
                  className="text-red-600 hover:text-red-700"
                >
                  {t('actions.delete')}
                </Button>
              </div>
              <div className="flex gap-2 mt-2 w-full">
                {onShare && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={(e) => onShare(file, e)}
                    className="flex-1"
                  >
                    {t('actions.share')}
                  </Button>
                )}
                {onEditMetadata && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={(e) => onEditMetadata(file, e)}
                    className="flex-1"
                  >
                    {t('actions.edit')}
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // List view
  return (
    <div className="bg-card border border-border rounded-lg divide-y divide-border">
      {files.map((file) => (
        <div
          key={file.id}
          onClick={() => onFileClick?.(file)}
          className="flex items-center gap-4 p-4 hover:bg-muted cursor-pointer"
        >
          <FileIcon fileType={file.fileType} mimeType={file.mimeType} size="md" />
          
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {file.originalFileName}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {formatFileSize(file.fileSize)} • {formatDate(file.uploadedAt)}
              {file.uploadedByName && ` • ${file.uploadedByName}`}
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => handleDownload(file, e)}
            >
              {t('actions.download')}
            </Button>
            {onShare && (
              <Button size="sm" variant="secondary" onClick={(e) => onShare(file, e)}>
                {t('actions.share')}
              </Button>
            )}
            {onEditMetadata && (
              <Button size="sm" variant="secondary" onClick={(e) => onEditMetadata(file, e)}>
                {t('actions.edit')}
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => handleDelete(file.id, e)}
              disabled={isDeleting && deletingId === file.id}
              className="text-red-600 hover:text-red-700"
            >
              {t('actions.delete')}
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
};


