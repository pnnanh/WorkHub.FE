import { useState } from 'react';
import { FileUpload } from '../components/FileUpload';
import { FileList } from '../components/FileList';
import { FilePreview } from '../components/FilePreview';
import { Button } from '@/shared/components/ui/Button';
import { useFiles } from '../hooks/useFiles';
import { FileType, FileMetadata, GetFilesParams } from '../types/file.types';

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
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showUploadPanel, setShowUploadPanel] = useState(false);
  const [selectedFile, setSelectedFile] = useState<FileMetadata | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const params: GetFilesParams = {
    entityType,
    entityId,
    fileType,
    search: searchQuery || undefined,
    pageSize: 50,
  };

  const { data: filesResponse, isLoading } = useFiles(params);
  const files = filesResponse?.value?.items || [];

  const handleFileClick = (file: FileMetadata) => {
    setSelectedFile(file);
  };

  const handleUploadComplete = () => {
    setShowUploadPanel(false);
    // Files will auto-refresh via React Query invalidation
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Loading files...</p>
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
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex border border-gray-300 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-2 text-sm ${viewMode === 'grid'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
            >
              Grid
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-2 text-sm border-l ${viewMode === 'list'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
            >
              List
            </button>
          </div>

          {/* Upload Button */}
          {showUpload && (
            <Button onClick={() => setShowUploadPanel(!showUploadPanel)}>
              {showUploadPanel ? 'Hide Upload' : 'Upload Files'}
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
      <FileList files={files} onFileClick={handleFileClick} viewMode={viewMode} />

      {/* File Preview Modal */}
      {selectedFile && (
        <FilePreview
          file={selectedFile}
          isOpen={!!selectedFile}
          onClose={() => setSelectedFile(null)}
        />
      )}
    </div>
  );
};
