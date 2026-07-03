'use client';

import React from 'react';

export interface UploadProgressProps {
  fileName: string;
  fileSize?: number;
  progress: number;
  onCancel: () => void;
  statusLabel?: string;
}

export default function UploadProgress({
  fileName,
  fileSize,
  progress,
  onCancel,
  statusLabel = 'Uploading...'
}: UploadProgressProps) {
  // Format bytes into readable format
  const formatBytes = (bytes?: number) => {
    if (bytes === undefined || bytes === 0) return '';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm transition-all duration-300">
      <div className="flex items-center justify-between gap-4 mb-2">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
            {statusLabel}
          </p>
          <h4 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 truncate mt-0.5" title={fileName}>
            {fileName}
          </h4>
          {fileSize !== undefined && (
            <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-0.5">
              {formatBytes(fileSize)}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
            {progress}%
          </span>
          <button
            onClick={onCancel}
            className="p-1 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all"
            title="Cancel uploading"
            aria-label="Cancel uploading"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
