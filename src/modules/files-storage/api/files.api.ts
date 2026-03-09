import { request } from '@/core/api/axios.config';
import { API_CONFIG, API_ENDPOINTS } from '@/config/api.config';
import type { ApiResponse, PaginatedResponse } from '@/core/types/api.types';
import type {
  FileMetadata,
  FileUploadRequest,
  FileUploadResponse,
  GetFilesParams,
} from '../types/file.types';

// Upload file
export const uploadFile = async (
  uploadRequest: FileUploadRequest
): Promise<ApiResponse<FileUploadResponse>> => {
  const formData = new FormData();
  formData.append('file', uploadRequest.file);

  if (uploadRequest.entityType) {
    formData.append('entityType', uploadRequest.entityType);
  }
  if (uploadRequest.entityId) {
    formData.append('entityId', uploadRequest.entityId);
  }
  if (uploadRequest.visibility !== undefined) {
    formData.append('visibility', uploadRequest.visibility.toString());
  }
  if (uploadRequest.description) {
    formData.append('description', uploadRequest.description);
  }
  if (uploadRequest.tags && uploadRequest.tags.length > 0) {
    formData.append('tags', JSON.stringify(uploadRequest.tags));
  }

  return request<FileUploadResponse>({
    url: API_ENDPOINTS.files.upload,
    method: 'POST',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

// Get file metadata
export const getFileMetadata = async (fileId: string): Promise<ApiResponse<FileMetadata>> => {
  return request<FileMetadata>({
    url: API_ENDPOINTS.files.getMetadata(fileId),
    method: 'GET',
  });
};

// Update file metadata
export const updateFileMetadata = async (fileId: string, data: Partial<FileMetadata>): Promise<ApiResponse<FileMetadata>> => {
  return request<FileMetadata>({
    url: API_ENDPOINTS.files.updateMetadata(fileId),
    method: 'PUT',
    data,
  });
};

// Get files list
export const getFiles = async (
  params?: GetFilesParams
): Promise<ApiResponse<PaginatedResponse<FileMetadata>>> => {
  return request<PaginatedResponse<FileMetadata>>({
    url: API_ENDPOINTS.files.list,
    method: 'GET',
    params: params as Record<string, unknown>,
  });
};

// Get recent files
export const getRecentFiles = async (limit: number = 10): Promise<ApiResponse<FileMetadata[]>> => {
  return request<FileMetadata[]>({
    url: API_ENDPOINTS.files.recent,
    method: 'GET',
    params: { limit },
  });
};

// Get files by entity
export const getEntityFiles = async (
  entityType: string,
  entityId: string
): Promise<ApiResponse<FileMetadata[]>> => {
  return request<FileMetadata[]>({
    url: API_ENDPOINTS.files.getEntityFiles(entityType, entityId),
    method: 'GET',
  });
};

// Download file
export const downloadFile = async (fileId: string): Promise<Blob> => {
  const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.files.download(fileId)}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
    },
  });

  if (!response.ok) {
    throw new Error('Download failed');
  }

  return response.blob();
};

// Get temporary file URL
export const getTemporaryFileUrl = async (fileId: string): Promise<ApiResponse<{ url: string }>> => {
  return request<{ url: string }>({
    url: API_ENDPOINTS.files.getUrl(fileId),
    method: 'GET',
  });
};

// Delete file
export const deleteFile = async (fileId: string): Promise<ApiResponse<void>> => {
  return request<void>({
    url: API_ENDPOINTS.files.delete(fileId),
    method: 'DELETE',
  });
};

// Share file
export const shareFile = async (fileId: string, payload: { userIds: string[]; permissions: string }): Promise<ApiResponse<void>> => {
  return request<void>({
    url: API_ENDPOINTS.files.share(fileId),
    method: 'POST',
    data: payload,
  });
};

// Get storage statistics
export const getStorageStatistics = async (): Promise<ApiResponse<Record<string, unknown>>> => {
  return request<Record<string, unknown>>({
    url: API_ENDPOINTS.files.statistics,
    method: 'GET',
  });
};

// Get file URL for preview
export const getFileUrl = (fileId: string): string => {
  return `${API_CONFIG.BASE_URL}${API_ENDPOINTS.files.download(fileId)}`;
};

