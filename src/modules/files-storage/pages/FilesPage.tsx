import { useState } from 'react';
import { FileBrowser } from '../components/FileBrowser';
import { FileSidebar } from '../components/FileSidebar';
import { FileType } from '../types/file.types';

export const FilesPage = () => {
  const [selectedType, setSelectedType] = useState<FileType | undefined>();

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">File Storage</h1>
        <p className="text-gray-600 mt-2">
          Securely upload, organize, and manage your organization's assets
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <FileSidebar
          selectedType={selectedType}
          onSelectType={setSelectedType}
        />

        <div className="flex-1 min-w-0">
          <FileBrowser
            showUpload={true}
            fileType={selectedType}
          />
        </div>
      </div>
    </div>
  );
};
