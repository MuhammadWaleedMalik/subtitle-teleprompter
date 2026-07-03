'use client';

import React, { useMemo } from 'react';
import { TeleprompterState, TeleprompterActions } from '../../hooks/useTeleprompter';

type Props = Pick<
  TeleprompterState & TeleprompterActions,
  'script' | 'setScript' | 'nextStep' | 'prevStep'
>;

const WORDS_PER_MINUTE = 130;

function computeStats(text: string) {
  const trimmed = text.trim();
  const words = trimmed.length === 0 ? 0 : trimmed.split(/\s+/).length;
  const characters = text.length;
  const lines = text.split('\n').length;
  const estimatedSeconds = Math.round((words / WORDS_PER_MINUTE) * 60);
  const minutes = Math.floor(estimatedSeconds / 60);
  const seconds = estimatedSeconds % 60;
  const speakTime =
    estimatedSeconds === 0
      ? '—'
      : minutes > 0
      ? `${minutes}m ${seconds}s`
      : `${seconds}s`;
  return { words, characters, lines, speakTime };
}

export default function StepEditScript({ script, setScript, nextStep, prevStep }: Props) {
  const stats = useMemo(() => computeStats(script), [script]);
  const canContinue = script.trim().length > 20;

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto w-full py-4">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-2">Edit Your Script</h2>
        <p className="text-zinc-400 text-sm">
          Write or refine your CV script. It will scroll on the teleprompter while you record.
        </p>
      </div>

      {/* Stat pills */}
      <div className="flex flex-wrap gap-3 justify-center">
        {[
          { label: 'Words', value: stats.words.toLocaleString() },
          { label: 'Characters', value: stats.characters.toLocaleString() },
          { label: 'Lines', value: stats.lines.toLocaleString() },
          { label: 'Speak Time', value: stats.speakTime, highlight: true },
        ].map(stat => (
          <div
            key={stat.label}
            className={`flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl border text-sm ${
              stat.highlight
                ? 'border-violet-600 bg-violet-600/10 text-violet-300'
                : 'border-zinc-700 bg-zinc-800/60 text-zinc-300'
            }`}
          >
            <span className="font-bold tabular-nums">{stat.value}</span>
            <span className="text-[10px] uppercase tracking-wider text-zinc-500">{stat.label}</span>
          </div>
        ))}
      </div>

      {/* Textarea */}
      <div className="relative">
        <textarea
          id="script-editor"
          value={script}
          onChange={e => setScript(e.target.value)}
          rows={18}
          spellCheck
          placeholder="Start typing your CV script here...&#10;&#10;e.g. Hello, my name is [Your Name], and I am a [Job Title] with [X] years of experience..."
          className="w-full px-5 py-4 rounded-2xl bg-zinc-800 border border-zinc-700 text-white placeholder-zinc-500 text-sm leading-relaxed resize-none focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/30 transition-all duration-200 font-mono"
        />
        {script.trim().length > 0 && (
          <button
            id="script-clear"
            onClick={() => setScript('')}
            title="Clear script"
            className="absolute top-3 right-3 p-1.5 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-zinc-700 transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <p className="text-xs text-zinc-500 text-center -mt-3">
        💾 Draft saved automatically in your browser
      </p>

      {!canContinue && script.trim().length > 0 && (
        <p className="text-xs text-amber-400 text-center">
          Script is too short — add at least a few sentences to continue.
        </p>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between gap-4">
        <button
          id="step2-back"
          onClick={prevStep}
          className="flex items-center gap-2 px-6 py-2.5 rounded-full border border-zinc-600 text-zinc-300 hover:border-zinc-500 hover:text-white text-sm font-medium transition-all duration-200"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Back
        </button>

        <button
          id="step2-continue"
          onClick={nextStep}
          disabled={!canContinue}
          className="flex items-center gap-2 px-8 py-2.5 rounded-full bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-violet-900/30 active:scale-95"
        >
          Preview Teleprompter
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </button>
      </div>
    </div>
  );
}
