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
    formData.append('relatedEntityType', uploadRequest.entityType);
  }
  if (uploadRequest.entityId) {
    formData.append('relatedEntityId', uploadRequest.entityId);
  }
  if (uploadRequest.visibility !== undefined) {
    formData.append('accessControl', uploadRequest.visibility.toString());
  }

  return request<FileUploadResponse>({
    url: API_ENDPOINTS.files.upload,
    method: 'POST',
    data: formData,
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

// Get recent files — BE expects `pageSize` (not `limit`) + optional `pageNumber`
export const getRecentFiles = async (pageSize: number = 10): Promise<ApiResponse<FileMetadata[]>> => {
  return request<FileMetadata[]>({
    url: API_ENDPOINTS.files.recent,
    method: 'GET',
    params: { pageSize },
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
  const response = await request<Blob>({
    url: API_ENDPOINTS.files.download(fileId),
    method: 'GET',
    responseType: 'blob',
  });

  if (!response.isSuccess || !response.value) {
    throw new Error('Download failed');
  }

  return response.value;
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

// Share file — BE expects { userIds, generatePublicLink, expiryMinutes }
export const shareFile = async (
  fileId: string,
  payload: { userIds: string[]; generatePublicLink?: boolean; expiryMinutes?: number }
): Promise<ApiResponse<void>> => {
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

