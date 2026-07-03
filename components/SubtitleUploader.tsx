'use client';

import React, { useState } from 'react';
import DragDropZone from './DragDropZone';
import UploadProgress from './UploadProgress';
import ErrorAlert from './ErrorAlert';

export interface SubtitleUploaderProps {
  file: File | null;
  isParsing: boolean;
  progress: number;
  error: string | null;
  format: 'srt' | 'vtt' | 'json' | null;
  subtitleCount: number;
  onUpload: (file: File) => void;
  onRemove: () => void;
  onCancel: () => void;
  maxSizeMB?: number;
  isVideoActive?: boolean;
  onAutoGenerate?: () => void;
  isTranscribing?: boolean;
  transcriptionStatus?: string;
  whisperModel?: 'Xenova/whisper-tiny' | 'Xenova/whisper-small';
  setWhisperModel?: (model: 'Xenova/whisper-tiny' | 'Xenova/whisper-small') => void;
}

export default function SubtitleUploader({
  file,
  isParsing,
  progress,
  error,
  format,
  subtitleCount,
  onUpload,
  onRemove,
  onCancel,
  maxSizeMB = 5,
  isVideoActive = false,
  onAutoGenerate,
  isTranscribing = false,
  transcriptionStatus = '',
  whisperModel = 'Xenova/whisper-tiny',
  setWhisperModel
}: SubtitleUploaderProps) {
  const [showConfirmReplace, setShowConfirmReplace] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const allowedExtensions = ['.srt', '.vtt', '.json'];

  const handleFileSelect = (selectedFile: File) => {
    if (file) {
      setPendingFile(selectedFile);
      setShowConfirmReplace(true);
    } else {
      onUpload(selectedFile);
    }
  };

  const handleConfirmReplace = () => {
    if (pendingFile) {
      onUpload(pendingFile);
      setPendingFile(null);
    }
    setShowConfirmReplace(false);
  };

  const handleCancelReplace = () => {
    setPendingFile(null);
    setShowConfirmReplace(false);
  };

  // Helper for size display
  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' Bytes';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="flex flex-col gap-4 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm transition-all duration-300">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-100">Subtitle Upload</h3>
          <p className="text-xs text-zinc-500 mt-0.5">Upload a subtitle file in SRT, WebVTT or JSON</p>
        </div>
        {file && !isParsing && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Parsed
          </span>
        )}
      </div>

      {error && <ErrorAlert message={error} />}

      {isTranscribing ? (
        <div className="w-full p-5 rounded-2xl border border-indigo-150 dark:border-indigo-900 bg-indigo-50/20 dark:bg-indigo-950/10 shadow-sm transition-all duration-300">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 rounded-lg bg-indigo-100 text-indigo-650 dark:bg-indigo-950 dark:text-indigo-400 flex items-center justify-center">
              <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                Whisper AI Transcribing
              </p>
              <h4 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 mt-0.5 truncate">
                {transcriptionStatus || 'Extracting speech data...'}
              </h4>
            </div>
          </div>
          <div className="w-full h-1.5 bg-zinc-150 dark:bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full w-[85%] animate-pulse" />
          </div>
        </div>
      ) : isParsing ? (
        <UploadProgress
          fileName={file ? file.name : 'Parsing subtitle...'}
          progress={progress}
          onCancel={onCancel}
          statusLabel="Parsing and validating content..."
        />
      ) : file ? (
        <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/20">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1 flex items-start gap-3">
              <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 mt-0.5">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 truncate" title={file.name}>
                  {file.name}
                </h4>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-xs text-zinc-500">
                  <span>{formatSize(file.size)}</span>
                  <span className="text-zinc-300 dark:text-zinc-700">•</span>
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400 uppercase">
                    {format}
                  </span>
                  <span className="text-zinc-300 dark:text-zinc-700">•</span>
                  <span className="font-medium text-emerald-600 dark:text-emerald-400">
                    {subtitleCount} entries
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 flex-shrink-0">
              <button
                onClick={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = allowedExtensions.join(',');
                  input.onchange = (e) => {
                    const nextFile = (e.target as HTMLInputElement).files?.[0];
                    if (nextFile) handleFileSelect(nextFile);
                  };
                  input.click();
                }}
                className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                title="Replace Subtitles"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 4.75" />
                </svg>
              </button>
              <button
                onClick={onRemove}
                className="p-1.5 rounded-lg border border-rose-100 bg-rose-50 text-rose-600 hover:text-rose-800 hover:bg-rose-100 dark:border-rose-950/30 dark:bg-rose-950/20 dark:text-rose-400 dark:hover:text-rose-300 dark:hover:bg-rose-900/30 transition-colors"
                title="Remove Subtitles"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <DragDropZone
          onFileSelect={handleFileSelect}
          allowedExtensions={allowedExtensions}
          maxSizeMB={maxSizeMB}
          label="Drag & drop your subtitle file here"
          subLabel="Supports SRT, WebVTT, JSON (up to 5MB)"
          icon={
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
        />
      )}

      {/* Suggest auto-transcribing if video is loaded and subtitles are blank */}
      {!file && !isParsing && !isTranscribing && isVideoActive && onAutoGenerate && (
        <div className="p-4 rounded-xl border border-indigo-100 dark:border-indigo-950/40 bg-indigo-50/30 dark:bg-indigo-950/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left transition-all">
          <div className="space-y-0.5 min-w-0 flex-1">
            <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
              No Subtitle File?
            </h4>
            <p className="text-[11px] text-zinc-550 dark:text-zinc-400 leading-normal">
              Auto-transcribe using local Whisper Speech-to-Text.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-end">
            <select
              value={whisperModel}
              onChange={(e) => setWhisperModel?.(e.target.value as any)}
              className="px-2 py-1.5 text-[11px] font-semibold rounded-lg border border-zinc-250 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 shadow-sm cursor-pointer"
            >
              <option value="Xenova/whisper-tiny">Tiny Model (~75MB - Fast)</option>
              <option value="Xenova/whisper-small">Small Model (~240MB - Accurate)</option>
            </select>
            <button
              onClick={onAutoGenerate}
              className="flex-shrink-0 text-xs font-bold px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors cursor-pointer flex items-center gap-1 hover:scale-[1.02] active:scale-95 transition-transform"
            >
              ⚡ Transcribe
            </button>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmReplace && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl animate-scale-in">
            <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <svg className="h-5 w-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              Replace Active Subtitles?
            </h4>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2.5 leading-relaxed">
              You are about to upload a new subtitle file: <span className="font-semibold text-zinc-800 dark:text-zinc-200">{pendingFile?.name}</span>. This will replace the currently loaded subtitle file and parsed records.
            </p>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={handleCancelReplace}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 transition-colors"
              >
                No, Keep Current
              </button>
              <button
                onClick={handleConfirmReplace}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
              >
                Yes, Replace
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
