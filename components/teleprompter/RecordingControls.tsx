'use client';

import React from 'react';

interface RecordingControlsProps {
  isRecording: boolean;
  isPaused: boolean;
  elapsedSeconds: number;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  disabled?: boolean;
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function RecordingControls({
  isRecording,
  isPaused,
  elapsedSeconds,
  onStart,
  onPause,
  onResume,
  onStop,
  disabled = false,
}: RecordingControlsProps) {
  return (
    <div className="flex items-center gap-3">
      {/* Timer display */}
      <div className="flex items-center gap-2 min-w-[80px]">
        {isRecording && (
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isPaused ? 'bg-amber-400' : 'bg-red-500 animate-pulse'
            }`}
          />
        )}
        <span className="text-white font-mono text-sm font-bold tabular-nums">
          {formatTime(elapsedSeconds)}
        </span>
      </div>

      <div className="flex items-center gap-2">
        {!isRecording ? (
          /* Start button */
          <button
            id="teleprompter-record-start"
            onClick={onStart}
            disabled={disabled}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-red-900/40 active:scale-95"
          >
            <span className="h-3 w-3 rounded-full bg-white" />
            Record
          </button>
        ) : (
          <>
            {/* Pause / Resume */}
            {isPaused ? (
              <button
                id="teleprompter-record-resume"
                onClick={onResume}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-all duration-200 shadow-lg active:scale-95"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
                Resume
              </button>
            ) : (
              <button
                id="teleprompter-record-pause"
                onClick={onPause}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-500 hover:bg-amber-400 text-white font-semibold text-sm transition-all duration-200 shadow-lg active:scale-95"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                </svg>
                Pause
              </button>
            )}

            {/* Stop */}
            <button
              id="teleprompter-record-stop"
              onClick={onStop}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-700 hover:bg-zinc-600 text-white font-semibold text-sm transition-all duration-200 shadow-lg active:scale-95"
            >
              <span className="h-3 w-3 rounded-sm bg-white" />
              Stop
            </button>
          </>
        )}
      </div>
    </div>
  );
}
