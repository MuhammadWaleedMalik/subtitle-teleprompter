'use client';

import { useState, useRef, useCallback } from 'react';

export interface WebcamRecorderState {
  isRecording: boolean;
  isPaused: boolean;
  recordedBlob: Blob | null;
  recordedUrl: string | null;
  elapsedSeconds: number;
  error: string | null;
  stream: MediaStream | null;
}

export interface WebcamRecorderActions {
  requestStream: () => Promise<void>;
  startRecording: () => void;
  pauseRecording: () => void;
  resumeRecording: () => void;
  stopRecording: () => void;
  downloadVideo: (filename?: string) => void;
  releaseStream: () => void;
  clearRecording: () => void;
  clearError: () => void;
}

export function useWebcamRecorder(): WebcamRecorderState & WebcamRecorderActions {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const requestStream = useCallback(async () => {
    setError(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: true,
      });
      setStream(mediaStream);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Camera access denied.';
      if (message.includes('Permission denied') || message.includes('NotAllowedError')) {
        setError('Camera or microphone access was denied. Please allow permissions and try again.');
      } else if (message.includes('NotFoundError')) {
        setError('No camera or microphone found on this device.');
      } else {
        setError(`Could not access media devices: ${message}`);
      }
    }
  }, []);

  const startRecording = useCallback(() => {
    if (!stream) {
      setError('No media stream available. Please allow camera access first.');
      return;
    }

    chunksRef.current = [];

    // Prefer webm/vp9 if supported
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
      ? 'video/webm;codecs=vp9,opus'
      : MediaRecorder.isTypeSupported('video/webm')
      ? 'video/webm'
      : '';

    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      setRecordedBlob(blob);
      setRecordedUrl(url);
      setIsRecording(false);
      setIsPaused(false);
    };

    recorder.onerror = () => {
      setError('Recording encountered an unexpected error.');
      setIsRecording(false);
      clearTimer();
    };

    recorder.start(500); // collect chunks every 500ms
    mediaRecorderRef.current = recorder;
    setIsRecording(true);
    setIsPaused(false);
    setElapsedSeconds(0);

    timerRef.current = setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
    }, 1000);
  }, [stream]);

  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      clearTimer();
    }
  }, []);

  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === 'paused') {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      timerRef.current = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    clearTimer();
  }, []);

  const downloadVideo = useCallback((filename: string = 'cv-recording.webm') => {
    if (!recordedUrl) return;
    const a = document.createElement('a');
    a.href = recordedUrl;
    a.download = filename;
    a.click();
  }, [recordedUrl]);

  const releaseStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    clearTimer();
  }, [stream]);

  const clearRecording = useCallback(() => {
    if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    setRecordedBlob(null);
    setRecordedUrl(null);
    setElapsedSeconds(0);
    chunksRef.current = [];
  }, [recordedUrl]);

  const clearError = useCallback(() => setError(null), []);

  return {
    isRecording,
    isPaused,
    recordedBlob,
    recordedUrl,
    elapsedSeconds,
    error,
    stream,
    requestStream,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    downloadVideo,
    releaseStream,
    clearRecording,
    clearError,
  };
}
