import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/components/ui/Button';
import { FileIcon } from './FileIcon';
import { getFileUrl } from '../api/files.api';
import type { FileMetadata } from '../types/file.types';
import { formatLocaleDateTime } from '@/core/utils/date.utils';

interface FilePreviewProps {
  file: FileMetadata;
  isOpen: boolean;
  onClose: () => void;
}

export const FilePreview = ({ file, isOpen, onClose }: FilePreviewProps) => {
    const { t } = useTranslation('files');
  const previewUrl = useMemo(() => getFileUrl(file.id), [file.id]);

  if (!isOpen) return null;

  const isImage = file.fileType === 1 || file.mimeType?.startsWith('image/');
  const isPdf = file.mimeType?.includes('pdf');
  const isVideo = file.fileType === 2 || file.mimeType?.startsWith('video/');
  const isAudio = file.fileType === 3 || file.mimeType?.startsWith('audio/');

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return `0 ${t('sizes.bytes')}`;
    const k = 1024;
    const sizes = [t('sizes.bytes'), t('sizes.kb'), t('sizes.mb'), t('sizes.gb')];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${Math.round((bytes / Math.pow(k, i)) * 100) / 100} ${sizes[i]}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75"
      onClick={onClose}
    >
      <div
        className="bg-card rounded-lg max-w-5xl max-h-[90vh] w-full m-4 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <FileIcon fileType={file.fileType} mimeType={file.mimeType} size="sm" />
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-foreground truncate">
                {file.originalFileName}
              </h3>
              <p className="text-sm text-muted-foreground">
                {formatFileSize(file.fileSize)} • {file.mimeType}
              </p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-2xl px-2"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4 bg-muted">
          {isImage && (
            <div className="flex items-center justify-center h-full">
              <img
                src={previewUrl}
                alt={file.originalFileName}
                className="max-w-full max-h-full object-contain"
              />
            </div>
          )}

          {isPdf && (
            <iframe
              src={previewUrl}
              className="w-full h-full min-h-150 border-0"
              title={file.originalFileName}
            />
          )}

          {isVideo && (
            <div className="flex items-center justify-center h-full">
              <video
                controls
                className="max-w-full max-h-full"
                src={previewUrl}
              >
                {t('errors.loadFiles')}
              </video>
            </div>
          )}

          {isAudio && (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              <span className="text-6xl">🎵</span>
              <audio controls className="w-full max-w-md" src={previewUrl}>
                {t('errors.loadFiles')}
              </audio>
            </div>
          )}

          {!isImage && !isPdf && !isVideo && !isAudio && (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <FileIcon fileType={file.fileType} mimeType={file.mimeType} size="lg" />
              <p className="mt-4 text-lg">{t('errors.loadFiles')}</p>
              <p className="mt-2 text-sm">{t('actions.download')}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t bg-card">
          <div className="text-sm text-muted-foreground">
            {file.uploadedByName && (
              <p>
                {t('preview.uploadedBy')} <span className="font-medium">{file.uploadedByName}</span>
              </p>
            )}
            <p className="text-muted-foreground">
              {formatLocaleDateTime(file.uploadedAt)}
            </p>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              {t('actions.close')}
            </Button>
            <Button
              onClick={() => {
                const a = document.createElement('a');
                a.href = previewUrl;
                a.download = file.originalFileName;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
              }}
            >
              {t('actions.download')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};


