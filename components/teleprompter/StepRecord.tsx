'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { TeleprompterState } from '../../hooks/useTeleprompter';
import { WebcamRecorderState, WebcamRecorderActions } from '../../hooks/useWebcamRecorder';
import ScrollingText from './ScrollingText';
import WebcamPreview from './WebcamPreview';
import RecordingControls from './RecordingControls';

type Props = Pick<TeleprompterState, 'script' | 'scrollSpeed' | 'fontSize' | 'mirrorMode'> &
  Pick<
    WebcamRecorderState & WebcamRecorderActions,
    | 'stream'
    | 'isRecording'
    | 'isPaused'
    | 'elapsedSeconds'
    | 'error'
    | 'recordedBlob'
    | 'requestStream'
    | 'startRecording'
    | 'pauseRecording'
    | 'resumeRecording'
    | 'stopRecording'
    | 'clearError'
  > & {
    prevStep: () => void;
    nextStep: () => void;
  };

export default function StepRecord({
  script,
  scrollSpeed,
  fontSize,
  mirrorMode,
  stream,
  isRecording,
  isPaused,
  elapsedSeconds,
  error,
  recordedBlob,
  requestStream,
  startRecording,
  pauseRecording,
  resumeRecording,
  stopRecording,
  clearError,
  prevStep,
  nextStep,
}: Props) {
  const [isScrolling, setIsScrolling] = useState(false);
  const [isRequestingCamera, setIsRequestingCamera] = useState(false);

  // Sync scroll with recording state
  useEffect(() => {
    if (isRecording && !isPaused) {
      setIsScrolling(true);
    } else {
      setIsScrolling(false);
    }
  }, [isRecording, isPaused]);

  // When recording stops and blob is ready, move to next step
  useEffect(() => {
    if (recordedBlob && !isRecording) {
      nextStep();
    }
  }, [recordedBlob, isRecording, nextStep]);

  const handleRequestCamera = useCallback(async () => {
    setIsRequestingCamera(true);
    await requestStream();
    setIsRequestingCamera(false);
  }, [requestStream]);

  return (
    <div className="flex flex-col gap-5 max-w-4xl mx-auto w-full py-4">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-2">Record Your Video</h2>
        <p className="text-zinc-400 text-sm">
          The script scrolls automatically when you start recording.
        </p>
      </div>

      {/* Error banner */}
      {error && (
        <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-red-950/40 border border-red-800/50 text-red-300 text-sm">
          <svg className="h-4 w-4 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <div className="flex-1">{error}</div>
          <button onClick={clearError} className="shrink-0 hover:text-red-200 transition-colors">✕</button>
        </div>
      )}

      {/* Main recording area */}
      <div className="relative w-full rounded-2xl overflow-hidden bg-black border border-zinc-800 shadow-2xl shadow-black/50" style={{ aspectRatio: '16/9' }}>
        
        {/* Scrolling script — full width background */}
        {stream ? (
          <ScrollingText
            text={script}
            scrollSpeed={scrollSpeed}
            fontSize={fontSize}
            mirrorMode={mirrorMode}
            isScrolling={isScrolling}
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          /* Camera permission prompt overlay */
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-zinc-950">
            <div className="flex flex-col items-center gap-3 text-center px-8">
              <div className="h-16 w-16 rounded-full bg-zinc-800 flex items-center justify-center">
                <svg className="h-8 w-8 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
                </svg>
              </div>
              <p className="text-white font-semibold text-lg">Camera Access Required</p>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Grant camera and microphone access to begin recording your CV video.
              </p>
              <button
                id="enable-camera"
                onClick={handleRequestCamera}
                disabled={isRequestingCamera}
                className="mt-2 flex items-center gap-2 px-7 py-3 rounded-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-semibold text-sm transition-all duration-200 shadow-lg active:scale-95"
              >
                {isRequestingCamera ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Requesting...
                  </>
                ) : (
                  <>
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
                    </svg>
                    Enable Camera
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Webcam PiP — bottom right */}
        {stream && (
          <div className="absolute bottom-4 right-4 w-36 sm:w-48 aspect-video rounded-xl overflow-hidden border-2 border-zinc-700 shadow-2xl">
            <WebcamPreview stream={stream} className="w-full h-full object-cover" mirrored muted />
          </div>
        )}

        {/* Recording indicator top-left */}
        {isRecording && (
          <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-sm border border-zinc-700">
            <span className={`h-2 w-2 rounded-full ${isPaused ? 'bg-amber-400' : 'bg-red-500 animate-pulse'}`} />
            <span className="text-white text-xs font-bold">{isPaused ? 'PAUSED' : 'REC'}</span>
          </div>
        )}
      </div>

      {/* Controls bar */}
      {stream && (
        <div className="flex items-center justify-center gap-4 p-4 rounded-2xl bg-zinc-800/60 border border-zinc-700">
          <RecordingControls
            isRecording={isRecording}
            isPaused={isPaused}
            elapsedSeconds={elapsedSeconds}
            onStart={startRecording}
            onPause={pauseRecording}
            onResume={resumeRecording}
            onStop={stopRecording}
            disabled={false}
          />
        </div>
      )}

      {/* Back navigation (only when not recording) */}
      {!isRecording && (
        <div className="flex">
          <button
            id="step4-back"
            onClick={prevStep}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full border border-zinc-600 text-zinc-300 hover:border-zinc-500 hover:text-white text-sm font-medium transition-all duration-200"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Back
          </button>
        </div>
      )}
    </div>
  );
}
