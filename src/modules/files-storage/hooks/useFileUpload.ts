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
    mutationFn: async (request: FileUploadRequest) => {
      setUploadProgress(0);
      
      // Simulate progress for now (in real app, use XMLHttpRequest or axios onUploadProgress)
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + 10, 90));
      }, 200);

      try {
        const response = await uploadFile(request);
        clearInterval(progressInterval);
        setUploadProgress(100);
        
        setTimeout(() => setUploadProgress(0), 1000);
        
        return response;
      } catch (error) {
        clearInterval(progressInterval);
        setUploadProgress(0);
        throw error;
      }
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
