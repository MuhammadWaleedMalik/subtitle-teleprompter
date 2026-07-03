'use client';

import React from 'react';
import { useTeleprompter, WizardStep } from '../../hooks/useTeleprompter';
import { useWebcamRecorder } from '../../hooks/useWebcamRecorder';
import StepChooseSource from './StepChooseSource';
import StepEditScript from './StepEditScript';
import StepPreview from './StepPreview';
import StepRecord from './StepRecord';
import StepSave from './StepSave';

const STEPS: { step: WizardStep; label: string }[] = [
  { step: 1, label: 'Source' },
  { step: 2, label: 'Script' },
  { step: 3, label: 'Preview' },
  { step: 4, label: 'Record' },
  { step: 5, label: 'Save' },
];

interface TeleprompterWizardProps {
  onExit: () => void;
  onGoToDashboard: () => void;
}

export default function TeleprompterWizard({ onExit, onGoToDashboard }: TeleprompterWizardProps) {
  const tp = useTeleprompter();
  const recorder = useWebcamRecorder();

  const handleStartOver = () => {
    recorder.clearRecording();
    recorder.releaseStream();
    tp.reset();
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-40 w-full border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Back button */}
          <button
            id="wizard-exit"
            onClick={onExit}
            className="flex items-center gap-2 text-zinc-400 hover:text-white text-sm font-medium transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Home
          </button>

          {/* Step progress */}
          <div className="flex items-center gap-1 sm:gap-2">
            {STEPS.map(({ step, label }, idx) => {
              const isCompleted = tp.currentStep > step;
              const isActive = tp.currentStep === step;
              return (
                <React.Fragment key={step}>
                  {idx > 0 && (
                    <div
                      className={`h-px w-4 sm:w-8 transition-colors duration-300 ${
                        isCompleted ? 'bg-violet-500' : 'bg-zinc-700'
                      }`}
                    />
                  )}
                  <div className="flex flex-col items-center gap-1">
                    <div
                      className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                        isCompleted
                          ? 'bg-violet-600 text-white'
                          : isActive
                          ? 'bg-violet-500 text-white ring-4 ring-violet-500/20'
                          : 'bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      {isCompleted ? (
                        <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        step
                      )}
                    </div>
                    <span
                      className={`hidden sm:block text-[10px] font-medium transition-colors ${
                        isActive ? 'text-violet-400' : isCompleted ? 'text-zinc-400' : 'text-zinc-600'
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                </React.Fragment>
              );
            })}
          </div>

          {/* Branding */}
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-violet-600 flex items-center justify-center text-sm">🎙</div>
            <span className="hidden sm:block text-sm font-semibold text-zinc-300">Teleprompter</span>
          </div>
        </div>
      </header>

      {/* Step content */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-8">
        {tp.currentStep === 1 && (
          <StepChooseSource
            scriptSource={tp.scriptSource}
            selectedTemplateId={tp.selectedTemplateId}
            aiJobTitle={tp.aiJobTitle}
            aiSkills={tp.aiSkills}
            aiExperience={tp.aiExperience}
            aiTone={tp.aiTone}
            setScriptSource={tp.setScriptSource}
            setSelectedTemplateId={tp.setSelectedTemplateId}
            setAiJobTitle={tp.setAiJobTitle}
            setAiSkills={tp.setAiSkills}
            setAiExperience={tp.setAiExperience}
            setAiTone={tp.setAiTone}
            setScript={tp.setScript}
            nextStep={tp.nextStep}
          />
        )}

        {tp.currentStep === 2 && (
          <StepEditScript
            script={tp.script}
            setScript={tp.setScript}
            nextStep={tp.nextStep}
            prevStep={tp.prevStep}
          />
        )}

        {tp.currentStep === 3 && (
          <StepPreview
            script={tp.script}
            scrollSpeed={tp.scrollSpeed}
            fontSize={tp.fontSize}
            mirrorMode={tp.mirrorMode}
            setScrollSpeed={tp.setScrollSpeed}
            setFontSize={tp.setFontSize}
            setMirrorMode={tp.setMirrorMode}
            nextStep={tp.nextStep}
            prevStep={tp.prevStep}
          />
        )}

        {tp.currentStep === 4 && (
          <StepRecord
            script={tp.script}
            scrollSpeed={tp.scrollSpeed}
            fontSize={tp.fontSize}
            mirrorMode={tp.mirrorMode}
            stream={recorder.stream}
            isRecording={recorder.isRecording}
            isPaused={recorder.isPaused}
            elapsedSeconds={recorder.elapsedSeconds}
            error={recorder.error}
            recordedBlob={recorder.recordedBlob}
            requestStream={recorder.requestStream}
            startRecording={recorder.startRecording}
            pauseRecording={recorder.pauseRecording}
            resumeRecording={recorder.resumeRecording}
            stopRecording={recorder.stopRecording}
            clearError={recorder.clearError}
            prevStep={tp.prevStep}
            nextStep={tp.nextStep}
          />
        )}

        {tp.currentStep === 5 && (
          <StepSave
            recordedBlob={recorder.recordedBlob}
            recordedUrl={recorder.recordedUrl}
            elapsedSeconds={recorder.elapsedSeconds}
            downloadVideo={recorder.downloadVideo}
            clearRecording={recorder.clearRecording}
            releaseStream={recorder.releaseStream}
            onStartOver={handleStartOver}
            onGoToDashboard={onGoToDashboard}
          />
        )}
      </main>
    </div>
  );
}
