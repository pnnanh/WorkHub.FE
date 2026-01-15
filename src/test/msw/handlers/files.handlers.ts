import { http, HttpResponse } from 'msw';
import type { ApiResponse, PaginatedResponse } from '@/core/types/api.types';
import type { FileMetadata, FileUploadResponse } from '@/modules/files-storage/types/file.types';
import { FileType, FileVisibility } from '@/modules/files-storage/types/file.types';

const mockFiles: FileMetadata[] = [
  {
    id: 'file-1',
    fileName: 'document.pdf',
    originalFileName: 'important-document.pdf',
    fileType: FileType.Document,
    mimeType: 'application/pdf',
    filePath: '/files/document.pdf',
    fileSize: 1024000,
    uploadedBy: 'user-1',
    uploadedByName: 'John Doe',
    uploadedAt: '2026-01-15T10:00:00Z',
    visibility: FileVisibility.Team,
    description: 'Important project document',
    tags: ['project', 'documentation'],
  },
  {
    id: 'file-2',
    fileName: 'screenshot.png',
    originalFileName: 'screenshot-2026.png',
    fileType: FileType.Image,
    mimeType: 'image/png',
    filePath: '/files/screenshot.png',
    fileSize: 512000,
    uploadedBy: 'user-2',
    uploadedByName: 'Jane Smith',
    uploadedAt: '2026-01-16T08:30:00Z',
    visibility: FileVisibility.Private,
  },
];

export const fileHandlers = [
  // Upload file
  http.post('http://localhost:5188/api/v1/files/upload', async () => {
    const uploadResponse: ApiResponse<FileUploadResponse> = {
        isSuccess: true,
        value: {
            fileId: 'new-file-id',
            fileName: 'uploaded-file.pdf',
            fileUrl: '/api/v1/files/new-file-id/download',
            fileSize: 2048000,
        },
        isFailure: false,
        error: null
    };
    return HttpResponse.json(uploadResponse);
  }),

  // Get files list
  http.get('http://localhost:5188/api/v1/files', () => {
    const response: ApiResponse<PaginatedResponse<FileMetadata>> = {
        isSuccess: true,
        value: {
            items: mockFiles,
            totalCount: mockFiles.length,
            pageNumber: 1,
            pageSize: 50,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false
        },
        isFailure: false,
        error: null
    };
    return HttpResponse.json(response);
  }),

  // Get file metadata
  http.get('http://localhost:5188/api/v1/files/:fileId', ({ params }) => {
    const file = mockFiles.find((f) => f.id === params.fileId);
    if (!file) {
      return HttpResponse.json(
        { success: false, message: 'File not found' },
        { status: 404 }
      );
    }
    const response: ApiResponse<FileMetadata> = {
        isSuccess: true,
        value: file,
        isFailure: false,
        error: null
    };
    return HttpResponse.json(response);
  }),

  // Delete file
  http.delete('http://localhost:5188/api/v1/files/:fileId', () => {
    const response: ApiResponse<void> = {
        isSuccess: true,
        value: null,
        isFailure: false,
        error: null
    };
    return HttpResponse.json(response);
  }),
];
