'use client';

import React, { useState } from 'react';
import { ScriptSource, TeleprompterState, TeleprompterActions } from '../../hooks/useTeleprompter';
import { SCRIPT_TEMPLATES } from './ScriptTemplates';
import { generateAIScript } from './AIScriptGenerator';

type Props = Pick<
  TeleprompterState & TeleprompterActions,
  | 'scriptSource'
  | 'selectedTemplateId'
  | 'aiJobTitle'
  | 'aiSkills'
  | 'aiExperience'
  | 'aiTone'
  | 'setScriptSource'
  | 'setSelectedTemplateId'
  | 'setAiJobTitle'
  | 'setAiSkills'
  | 'setAiExperience'
  | 'setAiTone'
  | 'setScript'
  | 'nextStep'
>;

const SOURCE_OPTIONS: { id: ScriptSource; label: string; icon: string; description: string }[] = [
  {
    id: 'write',
    label: 'Write Manually',
    icon: '✏️',
    description: 'Start with a blank canvas and write your own CV script from scratch.',
  },
  {
    id: 'template',
    label: 'Use Template',
    icon: '📄',
    description: 'Choose from professionally-written CV video templates and customize the placeholders.',
  },
  {
    id: 'ai',
    label: 'Generate with AI',
    icon: '🤖',
    description: 'Fill in a few details about yourself and our AI will draft a personalized script.',
  },
];

export default function StepChooseSource({
  scriptSource,
  selectedTemplateId,
  aiJobTitle,
  aiSkills,
  aiExperience,
  aiTone,
  setScriptSource,
  setSelectedTemplateId,
  setAiJobTitle,
  setAiSkills,
  setAiExperience,
  setAiTone,
  setScript,
  nextStep,
}: Props) {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleContinue = () => {
    if (scriptSource === 'template') {
      const template = SCRIPT_TEMPLATES.find(t => t.id === selectedTemplateId);
      if (template) {
        setScript(template.content);
      } else if (SCRIPT_TEMPLATES.length > 0) {
        setScript(SCRIPT_TEMPLATES[0].content);
        setSelectedTemplateId(SCRIPT_TEMPLATES[0].id);
      }
      nextStep();
    } else if (scriptSource === 'ai') {
      setIsGenerating(true);
      setTimeout(() => {
        const generated = generateAIScript({
          jobTitle: aiJobTitle,
          skills: aiSkills,
          experience: aiExperience,
          tone: aiTone,
        });
        setScript(generated);
        setIsGenerating(false);
        nextStep();
      }, 900);
    } else {
      nextStep();
    }
  };

  const canContinue =
    scriptSource === 'write' ||
    (scriptSource === 'template' && (selectedTemplateId !== null || SCRIPT_TEMPLATES.length > 0)) ||
    (scriptSource === 'ai' && aiJobTitle.trim().length > 0);

  return (
    <div className="flex flex-col items-center gap-8 max-w-3xl mx-auto w-full py-4">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-2">Choose Your Script Source</h2>
        <p className="text-zinc-400 text-sm">How would you like to create your CV video script?</p>
      </div>

      {/* Source selection cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
        {SOURCE_OPTIONS.map(option => (
          <button
            key={option.id}
            id={`source-${option.id}`}
            onClick={() => setScriptSource(option.id)}
            className={`flex flex-col items-center gap-3 p-6 rounded-2xl border-2 text-left transition-all duration-200 cursor-pointer ${
              scriptSource === option.id
                ? 'border-violet-500 bg-violet-500/10 shadow-lg shadow-violet-900/20'
                : 'border-zinc-700 bg-zinc-800/60 hover:border-zinc-600 hover:bg-zinc-800'
            }`}
          >
            <span className="text-4xl">{option.icon}</span>
            <div>
              <p className={`font-semibold text-sm text-center mb-1 ${
                scriptSource === option.id ? 'text-violet-300' : 'text-white'
              }`}>
                {option.label}
              </p>
              <p className="text-zinc-400 text-xs text-center leading-relaxed">
                {option.description}
              </p>
            </div>
            {scriptSource === option.id && (
              <span className="w-5 h-5 rounded-full bg-violet-500 flex items-center justify-center">
                <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Template picker */}
      {scriptSource === 'template' && (
        <div className="w-full flex flex-col gap-3 animate-in fade-in duration-300">
          <p className="text-sm font-semibold text-zinc-300">Select a template:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SCRIPT_TEMPLATES.map(template => (
              <button
                key={template.id}
                id={`template-${template.id}`}
                onClick={() => setSelectedTemplateId(template.id)}
                className={`flex flex-col gap-1.5 p-4 rounded-xl border text-left transition-all duration-200 ${
                  selectedTemplateId === template.id
                    ? 'border-violet-500 bg-violet-500/10'
                    : 'border-zinc-700 bg-zinc-800/60 hover:border-zinc-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                    {template.category}
                  </span>
                  {selectedTemplateId === template.id && (
                    <span className="text-violet-400 text-xs font-semibold">Selected</span>
                  )}
                </div>
                <p className={`font-semibold text-sm ${
                  selectedTemplateId === template.id ? 'text-violet-300' : 'text-white'
                }`}>
                  {template.label}
                </p>
                <p className="text-zinc-400 text-xs leading-relaxed">{template.description}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* AI form */}
      {scriptSource === 'ai' && (
        <div className="w-full flex flex-col gap-4 animate-in fade-in duration-300">
          <p className="text-sm font-semibold text-zinc-300">Tell us about yourself:</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Job Title <span className="text-red-400">*</span>
              </label>
              <input
                id="ai-job-title"
                type="text"
                value={aiJobTitle}
                onChange={e => setAiJobTitle(e.target.value)}
                placeholder="e.g. Senior Software Engineer"
                className="px-4 py-2.5 rounded-xl bg-zinc-800 border border-zinc-700 text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-violet-500 transition-colors"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Years of Experience
              </label>
              <input
                id="ai-experience"
                type="text"
                value={aiExperience}
                onChange={e => setAiExperience(e.target.value)}
                placeholder="e.g. 5+ years in full-stack development"
                className="px-4 py-2.5 rounded-xl bg-zinc-800 border border-zinc-700 text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-violet-500 transition-colors"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Key Skills
            </label>
            <input
              id="ai-skills"
              type="text"
              value={aiSkills}
              onChange={e => setAiSkills(e.target.value)}
              placeholder="e.g. React, TypeScript, Node.js, AWS, team leadership"
              className="px-4 py-2.5 rounded-xl bg-zinc-800 border border-zinc-700 text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-violet-500 transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Tone</label>
            <div className="flex gap-3">
              {(['professional', 'friendly', 'confident'] as const).map(tone => (
                <button
                  key={tone}
                  id={`tone-${tone}`}
                  onClick={() => setAiTone(tone)}
                  className={`flex-1 py-2 rounded-xl border text-sm font-medium capitalize transition-all duration-200 ${
                    aiTone === tone
                      ? 'border-violet-500 bg-violet-500/10 text-violet-300'
                      : 'border-zinc-700 bg-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-zinc-300'
                  }`}
                >
                  {tone}
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-zinc-500 italic">
            ✨ AI-assisted draft — generated client-side, no API key required.
          </p>
        </div>
      )}

      {/* CTA */}
      <button
        id="step1-continue"
        onClick={handleContinue}
        disabled={!canContinue || isGenerating}
        className="mt-2 flex items-center gap-2 px-8 py-3 rounded-full bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-violet-900/30 active:scale-95"
      >
        {isGenerating ? (
          <>
            <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Generating Script...
          </>
        ) : (
          <>
            Continue to Edit
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </>
        )}
      </button>
    </div>
  );
}
