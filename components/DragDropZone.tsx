'use client';

import React, { useState, useRef, DragEvent, ChangeEvent } from 'react';

export interface DragDropZoneProps {
  onFileSelect: (file: File) => void;
  allowedExtensions: string[];
  maxSizeMB: number;
  label: string;
  subLabel?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export default function DragDropZone({
  onFileSelect,
  allowedExtensions,
  maxSizeMB,
  label,
  subLabel,
  icon,
  disabled = false
}: DragDropZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [dragError, setDragError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (disabled) return;

    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const validateFile = (file: File): boolean => {
    setDragError(null);
    
    // Check size
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      setDragError(`File is too large (${sizeMB}MB). Maximum allowed size is ${maxSizeMB}MB.`);
      return false;
    }

    if (file.size === 0) {
      setDragError('File is empty (0 bytes).');
      return false;
    }

    // Check extension
    const extension = '.' + file.name.split('.').pop()?.toLowerCase();
    const isAllowed = allowedExtensions.includes(extension) || allowedExtensions.includes(file.type);
    if (!isAllowed) {
      setDragError(
        `Unsupported file format "${extension}". Expected: ${allowedExtensions.join(', ')}`
      );
      return false;
    }

    return true;
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const filesCount = e.dataTransfer.files.length;
      if (filesCount > 1) {
        setDragError('Only single file uploads are supported here.');
        return;
      }
      
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        onFileSelect(file);
      }
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (disabled) return;

    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        onFileSelect(file);
      }
    }
  };

  const onButtonClick = () => {
    if (disabled) return;
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full">
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed transition-all duration-300 min-h-[220px] text-center ${
          isDragActive
            ? 'border-indigo-500 bg-indigo-500/5 dark:bg-indigo-500/10'
            : dragError
            ? 'border-rose-400 bg-rose-500/5 dark:bg-rose-500/10'
            : 'border-zinc-300 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-950/20'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        onClick={onButtonClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept={allowedExtensions.join(',')}
          onChange={handleChange}
          disabled={disabled}
        />

        <div className="flex flex-col items-center gap-3">
          <div
            className={`p-3 rounded-xl transition-all duration-300 ${
              isDragActive
                ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400 scale-110'
                : dragError
                ? 'bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400'
                : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 shadow-sm'
            }`}
          >
            {icon ? (
              icon
            ) : (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            )}
          </div>

          <div className="space-y-1">
            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
              {isDragActive ? 'Drop your file here' : label}
            </p>
            {subLabel && (
              <p className="text-xs text-zinc-500 dark:text-zinc-500">{subLabel}</p>
            )}
          </div>

          {!disabled && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onButtonClick();
              }}
              className="mt-2 text-xs font-semibold px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors shadow-sm"
            >
              Browse Files
            </button>
          )}
        </div>
      </div>

      {dragError && (
        <div className="mt-3 flex items-start gap-2 text-xs text-rose-600 dark:text-rose-400">
          <svg className="h-4 w-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span className="font-medium">{dragError}</span>
        </div>
      )}
    </div>
  );
}
