'use client';

import React, { useEffect, useRef } from 'react';
import { WebcamRecorderState, WebcamRecorderActions } from '../../hooks/useWebcamRecorder';

type Props = Pick<
  WebcamRecorderState & WebcamRecorderActions,
  'recordedBlob' | 'recordedUrl' | 'elapsedSeconds' | 'downloadVideo' | 'clearRecording' | 'releaseStream'
> & {
  onStartOver: () => void;
  onGoToDashboard: () => void;
};

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function StepSave({
  recordedBlob,
  recordedUrl,
  elapsedSeconds,
  downloadVideo,
  clearRecording,
  releaseStream,
  onStartOver,
  onGoToDashboard,
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && recordedUrl) {
      videoRef.current.src = recordedUrl;
    }
  }, [recordedUrl]);

  // Release the stream when we reach the save step (recording is done)
  useEffect(() => {
    releaseStream();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fileSizeMB = recordedBlob
    ? (recordedBlob.size / (1024 * 1024)).toFixed(2)
    : '—';

  if (!recordedUrl) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 min-h-[300px] text-zinc-400">
        <p className="text-sm">No recording found. Please go back and record a video.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-7 max-w-3xl mx-auto w-full py-4">
      {/* Success header */}
      <div className="text-center flex flex-col items-center gap-3">
        <div className="h-16 w-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
          <svg className="h-8 w-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-white">Recording Complete!</h2>
        <p className="text-zinc-400 text-sm">
          Your CV video is ready. Preview it below, then download or start over.
        </p>
      </div>

      {/* Recording metadata pills */}
      <div className="flex flex-wrap gap-3 justify-center">
        <div className="flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl border border-zinc-700 bg-zinc-800/60">
          <span className="font-bold text-white tabular-nums">{formatTime(elapsedSeconds)}</span>
          <span className="text-[10px] uppercase tracking-wider text-zinc-500">Duration</span>
        </div>
        <div className="flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl border border-zinc-700 bg-zinc-800/60">
          <span className="font-bold text-white">{fileSizeMB} MB</span>
          <span className="text-[10px] uppercase tracking-wider text-zinc-500">File Size</span>
        </div>
        <div className="flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl border border-zinc-700 bg-zinc-800/60">
          <span className="font-bold text-white">WebM</span>
          <span className="text-[10px] uppercase tracking-wider text-zinc-500">Format</span>
        </div>
      </div>

      {/* Video playback */}
      <div className="w-full rounded-2xl overflow-hidden border border-zinc-700 shadow-xl shadow-black/40 bg-black">
        <video
          ref={videoRef}
          controls
          playsInline
          className="w-full"
          style={{ maxHeight: '400px' }}
        />
      </div>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
        <button
          id="download-video"
          onClick={() => downloadVideo('cv-recording.webm')}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-emerald-900/30 active:scale-95"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
          </svg>
          Download Video
        </button>

        <button
          id="go-to-dashboard"
          onClick={onGoToDashboard}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-violet-600 text-violet-400 hover:bg-violet-600/10 hover:text-violet-300 font-semibold text-sm transition-all duration-200"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Add Subtitles
        </button>

        <button
          id="start-over"
          onClick={() => { clearRecording(); onStartOver(); }}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-zinc-600 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200 font-semibold text-sm transition-all duration-200"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
          </svg>
          Start Over
        </button>
      </div>
    </div>
  );
}
