'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Subtitle } from '../types/subtitle';
import { formatTime } from '../utils/formatTime';

export interface VideoPlayerProps {
  src: string;
  subtitles?: Subtitle[];
}

export default function VideoPlayer({ src, subtitles = [] }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeSubtitle, setActiveSubtitle] = useState<Subtitle | null>(null);

  // Synchronise subtitle based on video current time
  useEffect(() => {
    if (subtitles.length === 0) {
      setActiveSubtitle(null);
      return;
    }
    const found = subtitles.find(sub => currentTime >= sub.start && currentTime <= sub.end);
    setActiveSubtitle(found || null);
  }, [currentTime, subtitles]);

  // Handle time tracking
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(err => {
          console.warn('Playback error:', err);
        });
      }
      setIsPlaying(!isPlaying);
    }
  };

  // Skip back/forward buttons
  const skip = (seconds: number) => {
    if (videoRef.current) {
      let nextTime = videoRef.current.currentTime + seconds;
      if (nextTime < 0) nextTime = 0;
      if (nextTime > duration) nextTime = duration;
      videoRef.current.currentTime = nextTime;
      setCurrentTime(nextTime);
    }
  };

  return (
    <div className="flex flex-col gap-3 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm transition-all duration-300">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div>
          <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-100 font-sans">Video Preview</h3>
          <p className="text-xs text-zinc-500">Live preview player with synced subtitle overlays</p>
        </div>
      </div>

      {/* HTML5 Player Container */}
      <div className="relative group aspect-video w-full overflow-hidden rounded-xl bg-zinc-950 shadow-inner flex items-center justify-center border border-zinc-800">
        <video
          ref={videoRef}
          src={src}
          className="w-full h-full object-contain"
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onClick={togglePlay}
          preload="metadata"
        />

        {/* Subtitle Overlay */}
        {activeSubtitle && (
          <div className="absolute bottom-12 left-4 right-4 flex justify-center text-center pointer-events-none transition-all duration-200">
            <span
              dir="auto"
              className="px-4 py-2 rounded-xl text-base md:text-lg font-medium text-white bg-zinc-950/85 border border-zinc-800 backdrop-blur-md shadow-lg max-w-[85%] whitespace-pre-wrap leading-relaxed inline-block"
            >
              {activeSubtitle.text}
            </span>
          </div>
        )}

        {/* Play State Indicator Center Hover */}
        {!isPlaying && (
          <button
            onClick={togglePlay}
            className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-auto"
            aria-label="Play video"
          >
            <div className="p-4 rounded-full bg-white/10 border border-white/20 text-white backdrop-blur-md shadow-2xl hover:scale-115 transition-transform duration-200">
              <svg className="h-8 w-8 fill-current" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </button>
        )}
      </div>

      {/* Video controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-2 bg-zinc-50 dark:bg-zinc-950 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800">
        {/* Playback Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => skip(-10)}
            className="p-2 rounded-lg border border-zinc-200 hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-all active:scale-95"
            title="Backward 10s"
            aria-label="Backward 10 seconds"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0019 16V8a1 1 0 00-1.6-.8l-5.334 4z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0011 16V8a1 1 0 00-1.6-.8l-5.334 4z" />
            </svg>
          </button>

          <button
            onClick={togglePlay}
            className="p-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all active:scale-95 flex items-center justify-center"
            title={isPlaying ? 'Pause' : 'Play'}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
              </svg>
            ) : (
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>

          <button
            onClick={() => skip(10)}
            className="p-2 rounded-lg border border-zinc-200 hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-all active:scale-95"
            title="Forward 10s"
            aria-label="Forward 10 seconds"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11.934 12.8a1 1 0 000-1.6L6.6 7.2A1 1 0 005 8v8a1 1 0 001.6.8l5.334-4z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.934 12.8a1 1 0 000-1.6l-5.334-4A1 1 0 0013 8v8a1 1 0 001.6.8l5.334-4z" />
            </svg>
          </button>
        </div>

        {/* Playback time tracking */}
        <div className="flex items-center gap-2 text-xs font-mono text-zinc-600 dark:text-zinc-400">
          <span className="font-semibold text-zinc-800 dark:text-zinc-200">
            {formatTime(currentTime, 'display')}
          </span>
          <span className="text-zinc-300 dark:text-zinc-700">/</span>
          <span>{formatTime(duration, 'display')}</span>
        </div>
      </div>
    </div>
  );
}
