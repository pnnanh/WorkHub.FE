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

// Delete file
export const deleteFile = async (fileId: string): Promise<ApiResponse<void>> => {
  return request<void>({
    url: API_ENDPOINTS.files.delete(fileId),
    method: 'DELETE',
  });
};

// Get file URL for preview
export const getFileUrl = (fileId: string): string => {
  return `${API_CONFIG.BASE_URL}${API_ENDPOINTS.files.download(fileId)}`;
};
