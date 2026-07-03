'use client';

import React, { useEffect, useRef } from 'react';

interface WebcamPreviewProps {
  stream: MediaStream | null;
  className?: string;
  mirrored?: boolean;
  muted?: boolean;
}

export default function WebcamPreview({
  stream,
  className = '',
  mirrored = true,
  muted = true,
}: WebcamPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      if (stream) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {
          // Autoplay may be blocked; user gesture will resolve it
        });
      } else {
        videoRef.current.srcObject = null;
      }
    }
  }, [stream]);

  if (!stream) {
    return (
      <div
        className={`flex items-center justify-center bg-zinc-900 rounded-2xl ${className}`}
      >
        <div className="flex flex-col items-center gap-3 text-zinc-500">
          <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z"
            />
          </svg>
          <p className="text-sm font-medium">Camera inactive</p>
        </div>
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted={muted}
      className={`rounded-2xl object-cover bg-zinc-900 ${className}`}
      style={{ transform: mirrored ? 'scaleX(-1)' : undefined }}
    />
  );
}
