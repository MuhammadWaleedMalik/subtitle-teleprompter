import { Subtitle } from '../types/subtitle';

/**
 * Parses a string in SRT (SubRip Subtitle) format into an array of Subtitle entries.
 * 
 * Supports:
 * - UTF-8 BOM
 * - Windows (\r\n) and Unix (\n) line endings
 * - Millisecond separators using either comma (,) or dot (.)
 * - Flexible timing lines and ID line detections
 * - Multi-line subtitle texts
 * 
 * Throws detailed error messages if timing is invalid or if the file structure is malformed.
 */
export function parseSRT(content: string): Subtitle[] {
  const subtitles: Subtitle[] = [];
  
  // Normalize line endings and strip UTF-8 BOM
  const normalized = content
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');
  
  // Split content by blank lines. A block is separated by one or more blank lines.
  const rawBlocks = normalized.split(/\n\s*\n/);
  
  let blockIndex = 0;
  for (const block of rawBlocks) {
    const lines = block.split('\n').map(line => line.trim()).filter(line => line !== '');
    if (lines.length === 0) continue;
    
    blockIndex++;
    
    // Find the line containing the timing arrow -->
    const timingLineIndex = lines.findIndex(line => line.includes('-->'));
    if (timingLineIndex === -1) {
      throw new Error(
        `Malformed SRT file at entry block ${blockIndex}. Missing timing separator '-->' in block:\n"${lines.join('\n')}"`
      );
    }
    
    const timingLine = lines[timingLineIndex];
    const parts = timingLine.split('-->');
    if (parts.length !== 2) {
      throw new Error(
        `Malformed SRT timing line at block ${blockIndex}: "${timingLine}". Expected exactly one '-->' separator.`
      );
    }
    
    const startStr = parts[0].trim();
    const endStr = parts[1].trim();
    
    let start: number;
    let end: number;
    
    try {
      start = parseSrtTimestamp(startStr);
      end = parseSrtTimestamp(endStr);
    } catch (e: any) {
      throw new Error(`Timing parsing error in block ${blockIndex}: ${e.message}`);
    }
    
    if (start > end) {
      throw new Error(
        `Logical timing error in block ${blockIndex}: Start time (${startStr}) cannot be after end time (${endStr}).`
      );
    }
    
    // Text lines are everything after the timing line
    const textLines = lines.slice(timingLineIndex + 1);
    const text = textLines.join('\n');
    
    // The ID can be the lines before the timing (usually a sequence number),
    // or we fall back to the block index if none is found.
    const id = lines.slice(0, timingLineIndex).join('-').trim() || blockIndex.toString();
    
    subtitles.push({
      id,
      start,
      end,
      text
    });
  }
  
  return subtitles;
}

/**
 * Parses an SRT timestamp format: HH:MM:SS,mmm or HH:MM:SS.mmm
 * Handles optional hour digit count (e.g. H:MM:SS) and pads milliseconds.
 */
function parseSrtTimestamp(timeStr: string): number {
  // Regex to match: H(H):MM:SS[,.]ms
  const regex = /^(\d{1,2}):(\d{2}):(\d{2})[,\.](\d{1,3})$/;
  const match = timeStr.match(regex);
  
  if (!match) {
    // Attempt to parse short timestamps: MM:SS[,.]ms
    const shortRegex = /^(\d{1,2}):(\d{2})[,\.](\d{1,3})$/;
    const shortMatch = timeStr.match(shortRegex);
    if (shortMatch) {
      const mins = parseInt(shortMatch[1], 10);
      const secs = parseInt(shortMatch[2], 10);
      const msStr = shortMatch[3].padEnd(3, '0').slice(0, 3);
      const ms = parseInt(msStr, 10);
      return mins * 60 + secs + ms / 1000;
    }
    throw new Error(`Invalid timestamp layout: "${timeStr}". Expected HH:MM:SS,mmm`);
  }
  
  const hrs = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const secs = parseInt(match[3], 10);
  // Pad milliseconds to ensure proper 3-digit conversion
  const msStr = match[4].padEnd(3, '0').slice(0, 3);
  const ms = parseInt(msStr, 10);
  
  return hrs * 3600 + mins * 60 + secs + ms / 1000;
}
