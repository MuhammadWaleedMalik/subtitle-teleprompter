'use client';

import React, { useState, useEffect } from 'react';
import VideoUploader from '../components/VideoUploader';
import SubtitleUploader from '../components/SubtitleUploader';
import VideoPlayer from '../components/VideoPlayer';
import SubtitleTable from '../components/SubtitleTable';
import EmptyState from '../components/EmptyState';
import Toast from '../components/Toast';
import TeleprompterWizard from '../components/teleprompter/TeleprompterWizard';
import { useVideoUpload } from '../hooks/useVideoUpload';
import { useSubtitleUpload } from '../hooks/useSubtitleUpload';
import { extractAudioTrack, transcribeAudio } from '../utils/transcribeVideo';

interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

type AppMode = 'home' | 'dashboard' | 'teleprompter';

// ─── Home Landing ────────────────────────────────────────────────────────────

function HomeLanding({ onSelect }: { onSelect: (mode: AppMode) => void }) {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center px-4 py-16">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-4">
        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-violet-900/40">
          <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        </div>
        <div>
          <h1 className="text-white font-bold text-xl tracking-tight">CV Video Studio</h1>
          <p className="text-zinc-500 text-xs font-medium tracking-wider uppercase">Production Tools</p>
        </div>
      </div>

      <p className="text-zinc-400 text-sm text-center max-w-md mb-12 leading-relaxed">
        A professional suite for creating, captioning, and recording your video CV. Choose a tool to get started.
      </p>

      {/* Mode cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl">
        {/* Dashboard card */}
        <button
          id="mode-dashboard"
          onClick={() => onSelect('dashboard')}
          className="group relative flex flex-col gap-5 p-8 rounded-3xl border border-zinc-800 bg-zinc-900 hover:border-indigo-500/50 hover:bg-zinc-900/80 transition-all duration-300 text-left cursor-pointer shadow-xl shadow-black/30 hover:shadow-indigo-900/20"
        >
          <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center group-hover:bg-indigo-500/20 transition-colors duration-300">
            <svg className="h-7 w-7 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>

          <div>
            <h2 className="text-white font-bold text-lg mb-2 group-hover:text-indigo-300 transition-colors">
              Video + Subtitles
            </h2>
            <p className="text-zinc-500 text-sm leading-relaxed">
              Upload a video and subtitle file (.srt, .vtt, .json). Parse, preview, and auto-transcribe using local Whisper AI.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {['SRT', 'VTT', 'JSON', 'Whisper AI'].map(tag => (
              <span key={tag} className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-950/60 text-indigo-400 border border-indigo-900/40">
                {tag}
              </span>
            ))}
          </div>

          <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <svg className="h-5 w-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </div>
        </button>

        {/* Teleprompter card */}
        <button
          id="mode-teleprompter"
          onClick={() => onSelect('teleprompter')}
          className="group relative flex flex-col gap-5 p-8 rounded-3xl border border-zinc-800 bg-zinc-900 hover:border-violet-500/50 hover:bg-zinc-900/80 transition-all duration-300 text-left cursor-pointer shadow-xl shadow-black/30 hover:shadow-violet-900/20"
        >
          <div className="h-14 w-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center group-hover:bg-violet-500/20 transition-colors duration-300">
            <svg className="h-7 w-7 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
            </svg>
          </div>

          <div>
            <h2 className="text-white font-bold text-lg mb-2 group-hover:text-violet-300 transition-colors">
              Teleprompter CV
            </h2>
            <p className="text-zinc-500 text-sm leading-relaxed">
              Write or generate your script, preview the teleprompter, then record yourself with your webcam — all in-browser.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {['Script', 'AI Draft', 'Webcam', 'Download'].map(tag => (
              <span key={tag} className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-violet-950/60 text-violet-400 border border-violet-900/40">
                {tag}
              </span>
            ))}
          </div>

          <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <svg className="h-5 w-5 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </div>
        </button>
      </div>

      <p className="mt-10 text-zinc-700 text-xs">
        100% client-side · No data leaves your browser
      </p>
    </div>
  );
}

// ─── Subtitle Dashboard ───────────────────────────────────────────────────────

function SubtitleDashboard({ onExit }: { onExit: () => void }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcriptionStatus, setTranscriptionStatus] = useState('');
  const [whisperModel, setWhisperModel] = useState<'Xenova/whisper-tiny' | 'Xenova/whisper-small'>('Xenova/whisper-tiny');

  const addToast = (message: string, type: 'success' | 'error' | 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const {
    file: videoFile,
    objectUrl: videoUrl,
    error: videoError,
    progress: videoProgress,
    isUploading: isVideoUploading,
    uploadVideo,
    removeVideo,
    cancelUpload: cancelVideoUpload
  } = useVideoUpload({ maxSizeMB: 500 });

  const {
    file: subFile,
    subtitles,
    format: subFormat,
    error: subError,
    progress: subProgress,
    isParsing: isSubParsing,
    uploadSubtitle,
    removeSubtitle,
    cancelUpload: cancelSubUpload,
    setSubtitles,
    setFile: setSubFile,
    setFormat: setSubFormat,
    setError: setSubError
  } = useSubtitleUpload({ maxSizeMB: 5 });

  useEffect(() => {
    if (videoFile) addToast(`Video "${videoFile.name}" loaded successfully!`, 'success');
  }, [videoFile]);

  useEffect(() => {
    if (subFile && subtitles.length > 0) {
      addToast(`Parsed ${subtitles.length} subtitle cues from "${subFile.name}" (${subFormat?.toUpperCase()}).`, 'success');
    }
  }, [subFile, subtitles.length, subFormat]);

  useEffect(() => { if (videoError) addToast(videoError, 'error'); }, [videoError]);
  useEffect(() => { if (subError) addToast(subError, 'error'); }, [subError]);

  const handleVideoRemove = () => { removeVideo(); handleSubtitleRemove(); addToast('Video file removed.', 'info'); };
  const handleSubtitleRemove = () => { removeSubtitle(); addToast('Subtitle file removed.', 'info'); };

  const handleAutoTranscribe = async () => {
    if (!videoFile) return;
    setIsTranscribing(true);
    setTranscriptionStatus('Initializing Web Audio...');
    setSubError(null);
    try {
      setTranscriptionStatus('Extracting audio track from media...');
      const audioData = await extractAudioTrack(videoFile);
      const transcribedSubs = await transcribeAudio(audioData, whisperModel, (status) => {
        setTranscriptionStatus(status);
      });
      setSubtitles(transcribedSubs);
      setSubFormat('json');
      const virtualFile = new File(
        [JSON.stringify(transcribedSubs, null, 2)],
        `${videoFile.name.replace(/\.[^/.]+$/, '')}_transcribed.json`,
        { type: 'application/json' }
      );
      setSubFile(virtualFile);
      addToast(`Whisper transcription completed! Created ${transcribedSubs.length} subtitle cues.`, 'success');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Speech recognition failed.';
      setSubError(message);
      addToast(message, 'error');
    } finally {
      setIsTranscribing(false);
      setTranscriptionStatus('');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 font-sans transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              id="dashboard-exit"
              onClick={onExit}
              className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white text-sm font-medium transition-colors mr-1"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
              Home
            </button>
            <div className="h-9 w-9 rounded-xl bg-indigo-600 dark:bg-indigo-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 tracking-wide">
                Subtitle Infrastructure
              </h1>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium tracking-wider uppercase">
                Upload & Parsing Dashboard
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900/50">
            Frontend Client
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
          <div className="lg:col-span-2 flex flex-col gap-6 w-full">
            <VideoUploader
              file={videoFile}
              isUploading={isVideoUploading}
              progress={videoProgress}
              error={videoError}
              onUpload={uploadVideo}
              onRemove={handleVideoRemove}
              onCancel={cancelVideoUpload}
              maxSizeMB={500}
            />
            <SubtitleUploader
              file={subFile}
              isParsing={isSubParsing}
              progress={subProgress}
              error={subError}
              format={subFormat}
              subtitleCount={subtitles.length}
              onUpload={uploadSubtitle}
              onRemove={handleSubtitleRemove}
              onCancel={cancelSubUpload}
              maxSizeMB={5}
              isVideoActive={!!videoFile}
              onAutoGenerate={handleAutoTranscribe}
              isTranscribing={isTranscribing}
              transcriptionStatus={transcriptionStatus}
              whisperModel={whisperModel}
              setWhisperModel={setWhisperModel}
            />
          </div>
          <div className="lg:col-span-3 w-full h-full">
            {videoUrl ? (
              <VideoPlayer src={videoUrl} subtitles={subtitles} />
            ) : (
              <div className="h-full flex flex-col justify-center min-h-[300px] lg:min-h-[460px] p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
                <EmptyState
                  title="No Video Active"
                  description="Drop or upload a video file (.mp4, .webm, .mov, etc.) to activate the synchronized playback viewport."
                  icon={
                    <div className="p-4 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-600">
                      <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </div>
                  }
                />
              </div>
            )}
          </div>
        </div>
        <div className="w-full">
          {subtitles.length > 0 ? (
            <SubtitleTable subtitles={subtitles} />
          ) : (
            <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
              <EmptyState
                title="No Subtitles Active"
                description="Drop or browse a subtitle file (.srt, .vtt, .json) to automatically detect format, parse, and verify timings."
                icon={
                  <div className="p-4 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-600">
                    <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                }
              />
            </div>
          )}
        </div>
      </main>

      <footer className="mt-auto py-6 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 text-center text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto px-4">
          <p>© {new Date().getFullYear()} Subtitle Infrastructure Module. Production-Ready Client View.</p>
        </div>
      </footer>

      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 w-full max-w-sm px-4 sm:px-0">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            id={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={removeToast}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Root Page ────────────────────────────────────────────────────────────────

export default function RootPage() {
  const [mode, setMode] = useState<AppMode>('home');

  if (mode === 'teleprompter') {
    return (
      <TeleprompterWizard
        onExit={() => setMode('home')}
        onGoToDashboard={() => setMode('dashboard')}
      />
    );
  }

  if (mode === 'dashboard') {
    return <SubtitleDashboard onExit={() => setMode('home')} />;
  }

  return <HomeLanding onSelect={setMode} />;
}
