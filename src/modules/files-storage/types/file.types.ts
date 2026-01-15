// Enums
export enum FileType {
  Document = 0,
  Image = 1,
  Video = 2,
  Audio = 3,
  Archive = 4,
  Other = 5,
}

export enum FileVisibility {
  Private = 0,
  Team = 1,
  Organization = 2,
  Public = 3,
}

// Core Types
export interface FileMetadata {
  id: string;
  fileName: string;
  originalFileName: string;
  fileType: FileType;
  mimeType: string;
  filePath: string;
  fileSize: number;
  uploadedBy: string;
  uploadedByName?: string;
  uploadedAt: string;
  visibility: FileVisibility;
  entityType?: string;
  entityId?: string;
  description?: string;
  tags?: string[];
}

// Request Types
export interface FileUploadRequest {
  file: File;
  entityType?: string;
  entityId?: string;
  visibility?: FileVisibility;
  description?: string;
  tags?: string[];
}

export interface GetFilesParams {
  entityType?: string;
  entityId?: string;
  fileType?: FileType;
  visibility?: FileVisibility;
  search?: string;
  pageNumber?: number;
  pageSize?: number;
}

// Response Types
export interface FileUploadResponse {
  fileId: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
}

export interface FileDownloadResponse {
  blob: Blob;
  fileName: string;
}
