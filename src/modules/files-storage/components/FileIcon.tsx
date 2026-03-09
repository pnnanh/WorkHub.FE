import { FileType } from '../types/file.types';

interface FileIconProps {
  fileType: FileType;
  mimeType?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const FileIcon = ({ fileType, mimeType, size = 'md' }: FileIconProps) => {
  const sizeClasses = {
    sm: 'text-2xl',
    md: 'text-4xl',
    lg: 'text-6xl',
  };

  const getIcon = () => {
    // Check specific mime types first
    if (mimeType) {
      if (mimeType.includes('pdf')) return '📄';
      if (mimeType.includes('word') || mimeType.includes('document')) return '📝';
      if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) return '📊';
      if (mimeType.includes('powerpoint') || mimeType.includes('presentation')) return '📽️';
      if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('tar')) return '🗜️';
    }

    // Fallback to file type
    switch (fileType) {
      case FileType.Document:
        return '📄';
      case FileType.Image:
        return '🖼️';
      case FileType.Video:
        return '🎥';
      case FileType.Audio:
        return '🎵';
      case FileType.Archive:
        return '🗜️';
      case FileType.Other:
      default:
        return '📎';
    }
  };

  return (
    <div className={`flex items-center justify-center ${sizeClasses[size]}`}>
      {getIcon()}
    </div>
  );
};

