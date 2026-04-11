# Files Module (Frontend Business Logic)

## 1. Scope and Responsibility

Files module handles file browsing, upload, download, sharing, and metadata:

- File browser/list/sidebar/preview
- Multipart upload with progress
- Entity-linked files
- Share and storage statistics

## 2. Route Mapping and Access

- `/files`

## 3. Real Code Map

- API: `src/modules/files-storage/api/files.api.ts`
- Pages: `FilesPage.tsx`
- Components: `FileBrowser`, `FileList`, `FileSidebar`, `FilePreview`, `FileUpload`, `FileSharingModal`, `FileIcon`
- Hooks: `useFiles`, `useFileUpload`, `useFileShare`, `useFileStatistics`
- Types: `file.types.ts`
- Tests: `hooks/__tests__/useFiles.test.ts`, `hooks/__tests__/useFileUpload.test.ts`

## 4. API Surface Used by Frontend

From `files.api.ts`:

- Upload/metadata: `uploadFile`, `getFileMetadata`, `updateFileMetadata`
- Listing: `getFiles`, `getRecentFiles`, `getEntityFiles`
- Download/URL: `downloadFile`, `getTemporaryFileUrl`, `getFileUrl`
- Management: `deleteFile`, `shareFile`, `getStorageStatistics`

## 5. Business Rules in Frontend

- Upload uses `multipart/form-data` and optional metadata tags
- File size/type constraints should follow API config constants
- Download flow currently uses `fetch` with bearer token header
- List/filter state should persist within current page session

## 6. Query Key Conventions

From `src/modules/files-storage/hooks/*`:

```typescript
['files', params]                  // File list with filters
['files', 'recent']                // Recently uploaded/accessed files
['files', 'entity', entityType, entityId]  // Files linked to entity
['files', 'metadata', fileId]      // File metadata detail
['files', 'statistics']            // Storage statistics
```

**Reasoning**:

- All file keys prefixed with 'files'
- Special keys for recent files and entity-linked files
- Metadata separated from main file list
- Statistics cached independently

## 7. Cache Invalidation Strategy

From `src/modules/files-storage/hooks/useFileUpload.ts` and `useFileShare.ts`:

**Mutation → Invalidation Matrix**:

- `uploadFile()` → invalidate `['files']`
- `uploadMultipleFiles()` → invalidate `['files']`
- `updateFileMetadata(fileId)` → invalidate `['files']`, `['files', 'metadata', fileId]`
- `deleteFile()` → invalidate `['files']`
- `shareFile()` → invalidate `['files']` (share status shown in list)

**Reasoning**:

- Upload/delete operations invalidate main file list
- Metadata updates invalidate both list and detail (list shows name, tags)
- Share operations invalidate list (share icon/status shown in file cards)
- Entity-linked files auto-refresh when entity context changes

## 8. Error Handling

Uses standard `src/core/utils/error.utils.ts`:

**Common Error Scenarios**:

- **404 Not Found**: File doesn't exist or already deleted → Show "File not found"
- **403 Forbidden**: No access to file → Show "You don't have permission to access this file"
- **400 Validation Error**: Invalid file type/size → Show "File type not allowed" or "File too large (max XMB)"
- **413 Payload Too Large**: File exceeds server limit → Show "File exceeds maximum size"
- **507 Insufficient Storage**: Storage quota exceeded → Show "Storage quota exceeded"
- **Network Error**: Upload interrupted → Show "Upload failed, check your connection"

**Error Display**:

- Upload: Progress bar + error state with retry button
- File list: Toast notifications for delete/share errors
- Download: Error toast + fallback download link
- Metadata edit: Inline validation errors

**Error Recovery**:

- Failed uploads show retry button
- Resumable uploads if supported (chunked upload)
- Download errors offer direct URL fallback
- Form preserves input on validation errors

## 9. i18n Namespace

- `public/locales/en/files.json`
- `public/locales/vi/files.json`
