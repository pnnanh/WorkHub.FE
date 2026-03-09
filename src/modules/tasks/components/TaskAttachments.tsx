/**
 * TaskAttachments component
 * Manage attachments related to a task
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../shared/components/ui/Button';
import type { TaskAttachment } from '../types';

interface TaskAttachmentsProps {
    attachments: TaskAttachment[];
    onUpload: (file: File) => void;
    onDelete: (attachmentId: string) => void;
    onDownload: (attachmentId: string, fileName: string) => void;
    isUploading?: boolean;
    isDeleting?: boolean;
    disabled?: boolean;
}

const TaskAttachments: React.FC<TaskAttachmentsProps> = ({
    attachments,
    onUpload,
    onDelete,
    onDownload,
    isUploading,
    isDeleting,
    disabled,
}) => {
    const { t } = useTranslation('tasks');
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            onUpload(e.target.files[0]);
            // Clear input
            e.target.value = '';
        }
    };

    const formatSize = (bytes: number) => {
        if (bytes === 0) return `0 ${t('attachments.bytes')}`;
        const k = 1024;
        const sizes = [t('attachments.bytes'), t('attachments.kb'), t('attachments.mb'), t('attachments.gb')];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-foreground">{t('attachments.title')}</h3>
                {!disabled && (
                    <div className="relative">
                        <input
                            type="file"
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            onChange={handleFileChange}
                            disabled={isUploading}
                        />
                        <Button
                            variant="secondary"
                            size="sm"
                            isLoading={isUploading}
                            className="pointer-events-none"
                        >
                            {t('attachments.uploadFile')}
                        </Button>
                    </div>
                )}
            </div>

            {attachments.length === 0 ? (
                <div className="text-center py-8 bg-muted rounded-lg border-2 border-dashed border-border">
                    <p className="text-sm text-muted-foreground">{t('attachments.noAttachments')}</p>
                </div>
            ) : (
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {attachments.map((file) => (
                        <li
                            key={file.id}
                            className="flex items-center gap-3 p-3 rounded-lg border border-border bg-card hover:bg-muted transition-colors"
                        >
                            <div className="h-10 w-10 shrink-0 bg-primary/10 rounded flex items-center justify-center">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6 text-primary"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                    />
                                </svg>
                            </div>
                            <div className="flex-1 min-w-0 text-sm">
                                <p className="font-medium text-foreground truncate" title={file.fileName}>
                                    {file.fileName}
                                </p>
                                <p className="text-muted-foreground">{formatSize(file.fileSize)}</p>
                            </div>
                            <div className="flex items-center gap-1">
                                <button
                                    onClick={() => onDownload(file.id, file.fileName)}
                                    className="p-1 text-muted-foreground hover:text-primary rounded transition-colors"
                                    title={t('attachments.download')}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                </button>
                                {!disabled && (
                                    <button
                                        onClick={() => onDelete(file.id)}
                                        className="p-1 text-muted-foreground hover:text-red-600 rounded transition-colors"
                                        title={t('attachments.delete')}
                                        disabled={isDeleting}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default TaskAttachments;


