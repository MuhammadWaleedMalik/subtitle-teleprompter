'use client';

import { useState, useCallback } from 'react';

export type ScriptSource = 'write' | 'template' | 'ai';
export type WizardStep = 1 | 2 | 3 | 4 | 5;

export interface TeleprompterState {
  currentStep: WizardStep;
  scriptSource: ScriptSource;
  script: string;
  scrollSpeed: number; // px per second
  fontSize: number; // rem
  mirrorMode: boolean;
  selectedTemplateId: string | null;
  aiJobTitle: string;
  aiSkills: string;
  aiExperience: string;
  aiTone: 'professional' | 'friendly' | 'confident';
}

export interface TeleprompterActions {
  setScriptSource: (source: ScriptSource) => void;
  setScript: (script: string) => void;
  setScrollSpeed: (speed: number) => void;
  setFontSize: (size: number) => void;
  setMirrorMode: (mirror: boolean) => void;
  setSelectedTemplateId: (id: string | null) => void;
  setAiJobTitle: (title: string) => void;
  setAiSkills: (skills: string) => void;
  setAiExperience: (experience: string) => void;
  setAiTone: (tone: TeleprompterState['aiTone']) => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (step: WizardStep) => void;
  reset: () => void;
}

const STORAGE_KEY = 'teleprompter_script_draft';

const DEFAULT_STATE: TeleprompterState = {
  currentStep: 1,
  scriptSource: 'write',
  script: '',
  scrollSpeed: 60,
  fontSize: 2.2,
  mirrorMode: false,
  selectedTemplateId: null,
  aiJobTitle: '',
  aiSkills: '',
  aiExperience: '',
  aiTone: 'professional',
};

function loadDraftFromStorage(): string {
  if (typeof window === 'undefined') return '';
  try {
    return localStorage.getItem(STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

function saveDraftToStorage(script: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, script);
  } catch {
    // ignore quota errors
  }
}

export function useTeleprompter(): TeleprompterState & TeleprompterActions {
  const [state, setState] = useState<TeleprompterState>(() => ({
    ...DEFAULT_STATE,
    script: loadDraftFromStorage(),
  }));

  const setScriptSource = useCallback((scriptSource: ScriptSource) => {
    setState(prev => ({ ...prev, scriptSource }));
  }, []);

  const setScript = useCallback((script: string) => {
    saveDraftToStorage(script);
    setState(prev => ({ ...prev, script }));
  }, []);

  const setScrollSpeed = useCallback((scrollSpeed: number) => {
    setState(prev => ({ ...prev, scrollSpeed }));
  }, []);

  const setFontSize = useCallback((fontSize: number) => {
    setState(prev => ({ ...prev, fontSize }));
  }, []);

  const setMirrorMode = useCallback((mirrorMode: boolean) => {
    setState(prev => ({ ...prev, mirrorMode }));
  }, []);

  const setSelectedTemplateId = useCallback((selectedTemplateId: string | null) => {
    setState(prev => ({ ...prev, selectedTemplateId }));
  }, []);

  const setAiJobTitle = useCallback((aiJobTitle: string) => {
    setState(prev => ({ ...prev, aiJobTitle }));
  }, []);

  const setAiSkills = useCallback((aiSkills: string) => {
    setState(prev => ({ ...prev, aiSkills }));
  }, []);

  const setAiExperience = useCallback((aiExperience: string) => {
    setState(prev => ({ ...prev, aiExperience }));
  }, []);

  const setAiTone = useCallback((aiTone: TeleprompterState['aiTone']) => {
    setState(prev => ({ ...prev, aiTone }));
  }, []);

  const nextStep = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentStep: Math.min(prev.currentStep + 1, 5) as WizardStep,
    }));
  }, []);

  const prevStep = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentStep: Math.max(prev.currentStep - 1, 1) as WizardStep,
    }));
  }, []);

  const goToStep = useCallback((step: WizardStep) => {
    setState(prev => ({ ...prev, currentStep: step }));
  }, []);

  const reset = useCallback(() => {
    saveDraftToStorage('');
    setState(DEFAULT_STATE);
  }, []);

  return {
    ...state,
    setScriptSource,
    setScript,
    setScrollSpeed,
    setFontSize,
    setMirrorMode,
    setSelectedTemplateId,
    setAiJobTitle,
    setAiSkills,
    setAiExperience,
    setAiTone,
    nextStep,
    prevStep,
    goToStep,
    reset,
  };
}
