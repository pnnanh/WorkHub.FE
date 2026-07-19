import { useState } from 'react';
import { useApiMutation } from '@/core/hooks/useApi';
import { useQueryClient } from '@tanstack/react-query';
import { uploadFile, deleteFile } from '../api/files.api';
import { fileKeys } from '../api/queryKeys';
import type { FileUploadRequest } from '../types/file.types';

export const useFileUpload = () => {
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const queryClient = useQueryClient();

  const uploadMutation = useApiMutation({
    mutationFn: async (uploadRequest: FileUploadRequest) => {
      setUploadProgress(0);

      const response = await uploadFile(uploadRequest, (progressEvent) => {
        if (progressEvent.total && progressEvent.total > 0) {
          const percent = Math.round((progressEvent.loaded / progressEvent.total) * 100);
          setUploadProgress(Math.min(percent, 99));
        }
      });

      setUploadProgress(100);
      setTimeout(() => setUploadProgress(0), 1000);

      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: fileKeys.all() });
    },
  });

  return {
    upload: uploadMutation.mutate,
    uploadAsync: uploadMutation.mutateAsync,
    isUploading: uploadMutation.isPending,
    uploadProgress,
    error: uploadMutation.error,
  };
};

export const useFileMutations = () => {
  const queryClient = useQueryClient();

  const deleteMutation = useApiMutation({
    mutationFn: (fileId: string) => deleteFile(fileId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: fileKeys.all() });
    },
  });

  return {
    deleteFile: deleteMutation.mutate,
    deleteFileAsync: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
};
