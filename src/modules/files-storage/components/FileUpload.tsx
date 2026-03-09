import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/components/ui/Button';
import { useFileUpload } from '../hooks/useFileUpload';
import type { FileUploadRequest, FileVisibility } from '../types/file.types';

interface FileUploadProps {
  onUploadComplete?: (fileId: string) => void;
  entityType?: string;
  entityId?: string;
  visibility?: FileVisibility;
  accept?: string;
  maxSize?: number; // in bytes
  multiple?: boolean;
}

export const FileUpload = ({
  onUploadComplete,
  entityType,
  entityId,
  visibility,
  accept,
  maxSize = 10 * 1024 * 1024, // 10MB default
  multiple = true,
}: FileUploadProps) => {
  const { t } = useTranslation('files');
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const { upload, isUploading, uploadProgress, error } = useFileUpload();

  const validateFile = useCallback((file: File): string | null => {
    if (maxSize && file.size > maxSize) {
      return `File ${file.name} exceeds maximum size of ${Math.round(maxSize / 1024 / 1024)}MB`;
    }
    return null;
  }, [maxSize]);

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files) return;

    const fileArray = Array.from(files);
    const validFiles: File[] = [];
    
    for (const file of fileArray) {
      const error = validateFile(file);
      if (error) {
        alert(error);
      } else {
        validFiles.push(file);
      }
    }

    if (!multiple && validFiles.length > 0) {
      setSelectedFiles([validFiles[0]]);
    } else {
      setSelectedFiles((prev) => [...prev, ...validFiles]);
    }
  }, [multiple, validateFile]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    for (const file of selectedFiles) {
      const request: FileUploadRequest = {
        file,
        entityType,
        entityId,
        visibility,
      };

      try {
        upload(request);
        onUploadComplete?.('uploaded');
      } catch (err) {
        console.error('Upload failed:', err);
      }
    }

    setSelectedFiles([]);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${Math.round((bytes / Math.pow(k, i)) * 100) / 100} ${sizes[i]}`;
  };

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          isDragOver
            ? 'border-primary bg-primary/10'
            : 'border-border hover:border-primary/50'
        }`}
        role="button"
        tabIndex={0}
        aria-label={t('dragDrop')}
      >
        <div className="flex flex-col items-center">
          <span className="text-6xl mb-4">📁</span>
          <p className="text-lg font-medium text-foreground mb-2">
            {isDragOver ? t('dropFiles') : t('dragDrop')}
          </p>
          <p className="text-sm text-muted-foreground mb-4">{t('or')}</p>
          
          <label htmlFor="file-input">
            <Button type="button" onClick={() => document.getElementById('file-input')?.click()}>
              {t('browseFiles')}
            </Button>
          </label>
          
          <input
            id="file-input"
            type="file"
            onChange={handleFileInput}
            accept={accept}
            multiple={multiple}
            className="hidden"
            aria-label={t('selectFiles')}
          />
          
          <p className="text-xs text-muted-foreground mt-4">
            Maximum file size: {Math.round(maxSize / 1024 / 1024)}MB
          </p>
        </div>
      </div>

      {/* Selected Files List */}
      {selectedFiles.length > 0 && (
        <div className="bg-card border border-border rounded-lg p-4">
          <h4 className="text-sm font-medium text-foreground mb-3">
            {t('selectedFiles')} ({selectedFiles.length})
          </h4>
          
          <div className="space-y-2">
            {selectedFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-2 bg-muted rounded"
              >
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <span className="text-2xl">📄</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {file.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>
                
                <button
                  onClick={() => removeFile(index)}
                  className="text-red-600 hover:text-red-800 px-2"
                  disabled={isUploading}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* Upload Progress */}
          {isUploading && uploadProgress > 0 ? (
            <div className="mt-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-foreground">{t('uploading')}</span>
                <span className="text-muted-foreground">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          ) : null}

          {/* Error Message */}
          {error ? (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
              {t('errors.upload')}
            </div>
          ) : null}

          {/* Upload Button */}
          <div className="mt-4 flex justify-end">
            <Button
              onClick={handleUpload}
              disabled={isUploading || selectedFiles.length === 0}
            >
              {isUploading ? t('uploading') : `${t('actions.upload')} ${selectedFiles.length} file(s)`}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};


