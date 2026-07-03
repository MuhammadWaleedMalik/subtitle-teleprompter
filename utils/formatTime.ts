/**
 * Formats a time in seconds to a string representation based on the requested format.
 * 
 * - 'srt': HH:MM:SS,mmm
 * - 'vtt': HH:MM:SS.mmm
 * - 'display': HH:MM:SS.mmm or MM:SS.mmm (condensed if hours are zero)
 */
export function formatTime(seconds: number, format: 'srt' | 'vtt' | 'display' = 'display'): string {
  if (isNaN(seconds) || seconds < 0) {
    return format === 'display' ? '00:00.000' : '00:00:00,000'.replace(',', format === 'vtt' ? '.' : ',');
  }
  
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.round((seconds % 1) * 1000);
  
  const pad = (num: number, size: number) => num.toString().padStart(size, '0');
  
  if (format === 'srt') {
    return `${pad(hrs, 2)}:${pad(mins, 2)}:${pad(secs, 2)},${pad(ms, 3)}`;
  }
  if (format === 'vtt') {
    return `${pad(hrs, 2)}:${pad(mins, 2)}:${pad(secs, 2)}.${pad(ms, 3)}`;
  }
  
  // Display format: if hrs > 0, show HH:MM:SS.mmm, else MM:SS.mmm
  const msStr = pad(ms, 3);
  if (hrs > 0) {
    return `${pad(hrs, 2)}:${pad(mins, 2)}:${pad(secs, 2)}.${msStr}`;
  }
  return `${pad(mins, 2)}:${pad(secs, 2)}.${msStr}`;
}
