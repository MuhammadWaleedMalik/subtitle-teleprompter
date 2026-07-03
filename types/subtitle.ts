export interface Subtitle {
  id: string;
  start: number; // in seconds
  end: number;   // in seconds
  text: string;
}

export type SubtitleFormat = 'srt' | 'vtt' | 'json';
