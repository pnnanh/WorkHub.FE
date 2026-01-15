import { FileBrowser } from '../components/FileBrowser';

export const FilesPage = () => {
  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">File Storage</h1>
        <p className="text-gray-600 mt-2">
          Upload, manage, and share your files
        </p>
      </div>

      <FileBrowser showUpload={true} />
    </div>
  );
};
