/**
 * Upload File component with drag and drop support
 */

import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { IoMdCloudUpload } from 'react-icons/io';
import { MdDelete } from 'react-icons/md';

export interface UploadFileProps {
  onFileSelect?: (file: File) => void;
  onFilesSelect?: (files: File[]) => void;
  accept?: string;
  maxSize?: number; // in bytes
  label?: string;
  multiple?: boolean;
  helperText?: string;
}

export const UploadFile: React.FC<UploadFileProps> = ({
  onFileSelect,
  onFilesSelect,
  accept = 'image/*',
  maxSize = 5 * 1024 * 1024, // 5MB
  label,
  multiple = false,
  helperText,
}) => {
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { t } = useTranslation('common');

  React.useEffect(() => {
    return () => {
      previewUrls.forEach((url) => {
        if (url.startsWith('blob:')) URL.revokeObjectURL(url);
      });
    };
  }, [previewUrls]);

  const handleImageUpload = () => {
    inputRef.current?.click();
  };

  const isTypeAccepted = (fileType: string, acceptPattern: string): boolean => {
    if (!acceptPattern || acceptPattern === '*/*') return true;
    return acceptPattern.split(',').some((pattern) => {
      const p = pattern.trim();
      if (p.endsWith('/*')) return fileType.startsWith(p.slice(0, -1));
      return fileType === p;
    });
  };

  const processFiles = (fileList: FileList | null) => {
    if (!fileList) return;

    const newFiles: File[] = [];
    const newPreviewUrls: string[] = [];

    Array.from(fileList).forEach((file) => {
      if (file.size > maxSize) {
        if (import.meta.env.DEV) console.warn(`File ${file.name} is too large`);
        return;
      }

      if (!accept || isTypeAccepted(file.type, accept)) {
        newFiles.push(file);
        if (file.type.startsWith('image/')) {
          newPreviewUrls.push(URL.createObjectURL(file));
        }
      }
    });

    const nextFiles = multiple ? [...files, ...newFiles] : newFiles;
    const nextPreviews = multiple ? [...previewUrls, ...newPreviewUrls] : newPreviewUrls;
    setFiles(nextFiles);
    setPreviewUrls(nextPreviews);

    if (!multiple && nextFiles[0]) {
      onFileSelect?.(nextFiles[0]);
    }
    if (nextFiles.length > 0) {
      onFilesSelect?.(nextFiles);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  };

  const removeFile = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index);
    const newPreviewUrls = previewUrls.filter((_, i) => i !== index);
    setFiles(newFiles);
    setPreviewUrls(newPreviewUrls);
  };

  return (
    <div className="flex flex-col gap-3 w-full">
      {label && (
        <label className="text-sm font-semibold text-foreground">
          {label}
        </label>
      )}
      {helperText ? <p className="text-xs text-muted-foreground">{helperText}</p> : null}

      {previewUrls.length === 0 ? (
        <div
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className={clsx(
            'w-full flex flex-col items-center justify-center rounded-lg py-12 px-6 border-2 border-dashed transition-all duration-300 cursor-pointer',
            isDragging
              ? 'border-primary bg-muted'
              : 'border-border bg-card hover:border-primary'
          )}
          onClick={handleImageUpload}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            multiple={multiple}
            onChange={handleFileChange}
            className="hidden"
          />
          <IoMdCloudUpload className="text-5xl text-primary mb-3" />
          <p className="text-center text-foreground font-medium mb-1">
            {t('common.dragAndDropHere')}
          </p>
          <p className="text-center text-muted-foreground text-sm mb-4">
            {t('common.or')}
          </p>
          <button
            className={clsx(
              'px-6 py-2 rounded-lg font-medium transition-all duration-200',
                'bg-primary text-primary-foreground hover:opacity-90'
            )}
              type="button"
          >
            {t('common.selectFile')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {previewUrls.map((url, index) => (
            <div
              key={url || index}
              className="relative group overflow-hidden rounded-lg bg-muted aspect-square"
            >
              {url ? <img src={url} alt={`Preview ${index + 1}`} className="h-full w-full object-cover" /> : null}
              <button
                type="button"
                onClick={() => removeFile(index)}
                className={clsx(
                  'absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200',
                  'bg-foreground/50 backdrop-blur-sm'
                )}
              >
                <MdDelete className="text-3xl text-primary-foreground" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={handleImageUpload}
            className={clsx(
              'aspect-square rounded-lg border-2 border-dashed border-border',
              'flex items-center justify-center hover:border-primary transition-colors duration-200',
              'bg-card'
            )}
          >
            <IoMdCloudUpload className="text-3xl text-primary" />
          </button>
        </div>
      )}
    </div>
  );
};

export default UploadFile;
