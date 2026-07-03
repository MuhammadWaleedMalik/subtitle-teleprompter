'use client';

import React, { useState } from 'react';
import { TeleprompterState, TeleprompterActions } from '../../hooks/useTeleprompter';
import ScrollingText from './ScrollingText';

type Props = Pick<
  TeleprompterState & TeleprompterActions,
  | 'script'
  | 'scrollSpeed'
  | 'fontSize'
  | 'mirrorMode'
  | 'setScrollSpeed'
  | 'setFontSize'
  | 'setMirrorMode'
  | 'nextStep'
  | 'prevStep'
>;

const SPEED_LABELS = [
  { value: 25, label: 'Very Slow' },
  { value: 50, label: 'Slow' },
  { value: 75, label: 'Normal' },
  { value: 100, label: 'Fast' },
  { value: 140, label: 'Very Fast' },
];

function getSpeedLabel(speed: number): string {
  const closest = SPEED_LABELS.reduce((prev, curr) =>
    Math.abs(curr.value - speed) < Math.abs(prev.value - speed) ? curr : prev
  );
  return closest.label;
}

export default function StepPreview({
  script,
  scrollSpeed,
  fontSize,
  mirrorMode,
  setScrollSpeed,
  setFontSize,
  setMirrorMode,
  nextStep,
  prevStep,
}: Props) {
  const [isScrolling, setIsScrolling] = useState(false);

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full py-4">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-2">Preview Teleprompter</h2>
        <p className="text-zinc-400 text-sm">
          Adjust speed and size until it feels comfortable. Hit Start to preview the scroll.
        </p>
      </div>

      {/* Controls panel */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-zinc-800/60 border border-zinc-700">
        {/* Scroll speed */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Scroll Speed
            </label>
            <span className="text-xs font-bold text-violet-400">
              {getSpeedLabel(scrollSpeed)} ({scrollSpeed} px/s)
            </span>
          </div>
          <input
            id="speed-slider"
            type="range"
            min={20}
            max={180}
            step={5}
            value={scrollSpeed}
            onChange={e => setScrollSpeed(Number(e.target.value))}
            className="w-full h-1.5 accent-violet-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-zinc-600">
            <span>Slow</span>
            <span>Fast</span>
          </div>
        </div>

        {/* Font size */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Font Size
            </label>
            <span className="text-xs font-bold text-violet-400">{fontSize.toFixed(1)}rem</span>
          </div>
          <input
            id="fontsize-slider"
            type="range"
            min={1.2}
            max={4}
            step={0.1}
            value={fontSize}
            onChange={e => setFontSize(Number(e.target.value))}
            className="w-full h-1.5 accent-violet-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-zinc-600">
            <span>Small</span>
            <span>Large</span>
          </div>
        </div>

        {/* Mirror mode toggle */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
            Mirror Mode
          </label>
          <button
            id="mirror-toggle"
            onClick={() => setMirrorMode(!mirrorMode)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-200 ${
              mirrorMode
                ? 'border-violet-500 bg-violet-500/15 text-violet-300'
                : 'border-zinc-600 bg-zinc-800 text-zinc-400 hover:border-zinc-500'
            }`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
            {mirrorMode ? 'Mirror On' : 'Mirror Off'}
          </button>
          <p className="text-[10px] text-zinc-600 leading-relaxed">
            Flip horizontally for a physical teleprompter glass.
          </p>
        </div>
      </div>

      {/* Teleprompter preview window */}
      <div className="relative h-80 rounded-2xl overflow-hidden bg-black border border-zinc-700 shadow-2xl shadow-black/50">
        <ScrollingText
          text={script}
          scrollSpeed={scrollSpeed}
          fontSize={fontSize}
          mirrorMode={mirrorMode}
          isScrolling={isScrolling}
          onScrollEnd={() => setIsScrolling(false)}
          className="h-full w-full"
        />

        {/* Play/Pause overlay button */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
          <button
            id="preview-scroll-toggle"
            onClick={() => setIsScrolling(prev => !prev)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm shadow-lg transition-all duration-200 active:scale-95 ${
              isScrolling
                ? 'bg-zinc-800 text-white border border-zinc-600 hover:bg-zinc-700'
                : 'bg-violet-600 text-white hover:bg-violet-500 shadow-violet-900/40'
            }`}
          >
            {isScrolling ? (
              <>
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                </svg>
                Stop Preview
              </>
            ) : (
              <>
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
                Start Preview
              </>
            )}
          </button>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between gap-4">
        <button
          id="step3-back"
          onClick={() => { setIsScrolling(false); prevStep(); }}
          className="flex items-center gap-2 px-6 py-2.5 rounded-full border border-zinc-600 text-zinc-300 hover:border-zinc-500 hover:text-white text-sm font-medium transition-all duration-200"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Back
        </button>

        <button
          id="step3-continue"
          onClick={() => { setIsScrolling(false); nextStep(); }}
          className="flex items-center gap-2 px-8 py-2.5 rounded-full bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-violet-900/30 active:scale-95"
        >
          Start Recording
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </button>
      </div>
    </div>
  );
}
