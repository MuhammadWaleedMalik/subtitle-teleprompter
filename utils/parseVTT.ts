import { Subtitle } from '../types/subtitle';

/**
 * Parses a WebVTT (Web Video Text Tracks) string into an array of Subtitle entries.
 * 
 * Supports:
 * - WEBVTT signature header check
 * - Ignoring headers (NOTE, STYLE, REGION)
 * - Removing inline cue tags (e.g. <b>, <i>, <u-styled>, <v Voice Name>)
 * - Removing trailing timing configurations (e.g., align:middle, size:50%)
 * - Standard VTT timestamp format (MM:SS.mmm or HH:MM:SS.mmm)
 * 
 * Throws errors if timing values are malformed or missing.
 */
export function parseVTT(content: string): Subtitle[] {
  const subtitles: Subtitle[] = [];
  
  // Normalize line endings and strip UTF-8 BOM
  const normalized = content
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');
  
  if (!normalized.startsWith('WEBVTT')) {
    throw new Error('Invalid WebVTT file: File must start with the signature "WEBVTT".');
  }
  
  // Split content by blank lines. A block is separated by one or more blank lines.
  const rawBlocks = normalized.split(/\n\s*\n/);
  
  let blockIndex = 0;
  for (const block of rawBlocks) {
    const lines = block.split('\n').map(line => line.trim()).filter(line => line !== '');
    if (lines.length === 0) continue;
    
    // Skip file-level declarations like WEBVTT, NOTE, STYLE, REGION.
    // If the first line starts with these and the block does not have a timing arrow.
    const hasTimingLine = lines.some(line => line.includes('-->'));
    if (!hasTimingLine) {
      const firstLine = lines[0].toUpperCase();
      if (
        firstLine.startsWith('WEBVTT') || 
        firstLine.startsWith('NOTE') || 
        firstLine.startsWith('STYLE') || 
        firstLine.startsWith('REGION')
      ) {
        continue; // Skip header blocks, comments, styles, and regions
      }
    }
    
    blockIndex++;
    
    const timingLineIndex = lines.findIndex(line => line.includes('-->'));
    if (timingLineIndex === -1) {
      // If it doesn't contain timing info and wasn't explicitly skipped,
      // it's a malformed block. We'll skip or report error.
      continue;
    }
    
    const timingLine = lines[timingLineIndex];
    const parts = timingLine.split('-->');
    if (parts.length !== 2) {
      throw new Error(
        `Malformed WebVTT timing line at block ${blockIndex}: "${timingLine}". Expected exactly one '-->' separator.`
      );
    }
    
    const startStr = parts[0].trim();
    const restStr = parts[1].trim();
    
    // WebVTT timing lines can have cues/settings trailing, like:
    // "00:00:01.000 --> 00:00:04.000 align:middle size:50%"
    // We isolate the end timestamp, which is the first word.
    const endStr = restStr.split(/\s+/)[0];
    
    let start: number;
    let end: number;
    
    try {
      start = parseVttTimestamp(startStr);
      end = parseVttTimestamp(endStr);
    } catch (e: any) {
      throw new Error(`Timing parsing error in WebVTT block ${blockIndex}: ${e.message}`);
    }
    
    if (start > end) {
      throw new Error(
        `Logical timing error in WebVTT block ${blockIndex}: Start time (${startStr}) cannot be after end time (${endStr}).`
      );
    }
    
    // Text lines are everything after the timing line
    const textLines = lines.slice(timingLineIndex + 1);
    
    // Clean WebVTT tags like <v Voice> or <b>bold</b> or <i>italic</i>
    const rawText = textLines.join('\n');
    const cleanText = rawText
      .replace(/<\/?[^>]+(>|$)/g, '') // Strips HTML-like WebVTT tags
      .trim();
    
    const id = lines.slice(0, timingLineIndex).join('-').trim() || blockIndex.toString();
    
    subtitles.push({
      id,
      start,
      end,
      text: cleanText
    });
  }
  
  return subtitles;
}

/**
 * Parses WebVTT timestamp formats: MM:SS.mmm or HH:MM:SS.mmm
 */
function parseVttTimestamp(timeStr: string): number {
  const parts = timeStr.split(':');
  
  if (parts.length === 2) {
    // MM:SS.mmm
    const mins = parseInt(parts[0], 10);
    const secsWithMs = parseFloat(parts[1]);
    
    if (isNaN(mins) || isNaN(secsWithMs)) {
      throw new Error(`Invalid WebVTT short timestamp: "${timeStr}"`);
    }
    return mins * 60 + secsWithMs;
  } else if (parts.length === 3) {
    // HH:MM:SS.mmm
    const hrs = parseInt(parts[0], 10);
    const mins = parseInt(parts[1], 10);
    const secsWithMs = parseFloat(parts[2]);
    
    if (isNaN(hrs) || isNaN(mins) || isNaN(secsWithMs)) {
      throw new Error(`Invalid WebVTT long timestamp: "${timeStr}"`);
    }
    return hrs * 3600 + mins * 60 + secsWithMs;
  }
  
  throw new Error(`Invalid WebVTT timestamp format: "${timeStr}". Expected MM:SS.mmm or HH:MM:SS.mmm`);
}
