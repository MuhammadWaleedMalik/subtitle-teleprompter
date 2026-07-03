import { SubtitleFormat } from '../types/subtitle';

/**
 * Auto-detects the format of a subtitle file content.
 * 
 * Inspects:
 * 1. Content signatures (starts with WEBVTT, starting brackets for JSON, SRT cue lines)
 * 2. File extension as fallback
 */
export function detectSubtitleFormat(content: string, fileName?: string): SubtitleFormat {
  const normalized = content.trim().replace(/^\uFEFF/, '');
  
  // 1. Content Checks
  if (normalized.startsWith('WEBVTT')) {
    return 'vtt';
  }
  
  if (normalized.startsWith('[') || normalized.startsWith('{')) {
    try {
      JSON.parse(normalized);
      return 'json';
    } catch {
      // If it looks like JSON but is invalid, it is likely malformed JSON
      return 'json';
    }
  }
  
  // SRT check: includes '-->' timing indicator and uses comma/dots or follows numbering patterns
  if (normalized.includes('-->')) {
    // WebVTT timing lines also have '-->', but we check for WEBVTT signature first.
    // If not WebVTT, and it has '-->', it's most likely SRT.
    return 'srt';
  }
  
  // 2. Extension Check Fallback
  if (fileName) {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (ext === 'srt') return 'srt';
    if (ext === 'vtt') return 'vtt';
    if (ext === 'json') return 'json';
  }
  
  throw new Error(
    'Unable to detect subtitle format. Please upload a valid SRT, WebVTT, or JSON subtitle file.'
  );
}
