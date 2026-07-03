import { useState, useCallback, useRef, useEffect } from 'react';

export interface UseVideoUploadOptions {
  maxSizeMB?: number;
  allowedTypes?: string[];
}

export function useVideoUpload(options: UseVideoUploadOptions = {}) {
  const {
    maxSizeMB = 500, // 500MB default limit
    allowedTypes = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'] // .mp4, .webm, .mov, .avi, .mkv
  } = options;

  const [file, setFile] = useState<File | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const progressIntervalRef = useRef<number | null>(null);

  // Clean up Object URL to prevent memory leaks
  const cleanUp = useCallback(() => {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
    setFile(null);
    setObjectUrl(null);
    setError(null);
    setProgress(0);
    setIsUploading(false);
    if (progressIntervalRef.current) {
      window.clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
  }, [objectUrl]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (progressIntervalRef.current) {
        window.clearInterval(progressIntervalRef.current);
      }
    };
  }, []);

  const uploadVideo = useCallback((uploadFile: File) => {
    // Clean up current video state first
    if (progressIntervalRef.current) {
      window.clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
    setError(null);
    setProgress(0);
    
    // Validate empty file
    if (uploadFile.size === 0) {
      setError('Selected video file is empty (0 bytes).');
      return;
    }

    // Validate type/extension
    const fileExtension = '.' + uploadFile.name.split('.').pop()?.toLowerCase();
    const allowedExtensions = ['.mp4', '.webm', '.mov', '.avi', '.mkv'];
    const isAllowedType = allowedTypes.includes(uploadFile.type) || allowedExtensions.includes(fileExtension);
    
    if (!isAllowedType) {
      setError(`Unsupported video format. Supported types are: MP4, WebM, MOV, AVI, MKV. Got: ${uploadFile.type || fileExtension}`);
      return;
    }

    // Validate size
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (uploadFile.size > maxSizeBytes) {
      const fileSizeMB = (uploadFile.size / (1024 * 1024)).toFixed(1);
      setError(`Video file is too large (${fileSizeMB}MB). Maximum allowed size is ${maxSizeMB}MB.`);
      return;
    }

    setIsUploading(true);
    
    // Simulate high-fidelity upload progress based on file size
    let currentProgress = 0;
    const intervalTime = 30; // ms
    // Dynamic upload duration: bigger files upload slower (simulate real world network/buffer delay)
    const simulatedDuration = Math.min(2500, Math.max(600, (uploadFile.size / (1024 * 1024)) * 3));
    const step = 100 / (simulatedDuration / intervalTime);

    progressIntervalRef.current = window.setInterval(() => {
      currentProgress += step;
      if (currentProgress >= 100) {
        setProgress(100);
        setIsUploading(false);
        if (progressIntervalRef.current) {
          window.clearInterval(progressIntervalRef.current);
          progressIntervalRef.current = null;
        }
        
        // Generate client-side Object URL
        const url = URL.createObjectURL(uploadFile);
        setFile(uploadFile);
        setObjectUrl(url);
      } else {
        setProgress(Math.round(currentProgress));
      }
    }, intervalTime);
  }, [allowedTypes, maxSizeMB]);

  const cancelUpload = useCallback(() => {
    if (progressIntervalRef.current) {
      window.clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
    setIsUploading(false);
    setProgress(0);
    setError('Upload cancelled by user.');
  }, []);

  return {
    file,
    objectUrl,
    error,
    progress,
    isUploading,
    uploadVideo,
    removeVideo: cleanUp,
    cancelUpload
  };
}
