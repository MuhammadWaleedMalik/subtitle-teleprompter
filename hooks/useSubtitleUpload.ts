import { useState, useCallback, useRef, useEffect } from 'react';
import { Subtitle, SubtitleFormat } from '../types/subtitle';
import { detectSubtitleFormat } from '../utils/detectSubtitleFormat';
import { parseSRT } from '../utils/parseSRT';
import { parseVTT } from '../utils/parseVTT';
import { parseJSON } from '../utils/parseJSON';

export interface UseSubtitleUploadOptions {
  maxSizeMB?: number;
}

export function useSubtitleUpload(options: UseSubtitleUploadOptions = {}) {
  const { maxSizeMB = 5 } = options; // Default 5MB limit for text subtitle files

  const [file, setFile] = useState<File | null>(null);
  const [subtitles, setSubtitles] = useState<Subtitle[]>([]);
  const [format, setFormat] = useState<SubtitleFormat | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const parseIntervalRef = useRef<number | null>(null);

  const cleanUp = useCallback(() => {
    setFile(null);
    setSubtitles([]);
    setFormat(null);
    setError(null);
    setProgress(0);
    setIsParsing(false);
    if (parseIntervalRef.current) {
      window.clearInterval(parseIntervalRef.current);
      parseIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (parseIntervalRef.current) {
        window.clearInterval(parseIntervalRef.current);
      }
    };
  }, []);

  const uploadSubtitle = useCallback((uploadFile: File) => {
    if (parseIntervalRef.current) {
      window.clearInterval(parseIntervalRef.current);
      parseIntervalRef.current = null;
    }
    setError(null);
    setProgress(0);

    // Validate size limit
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (uploadFile.size > maxSizeBytes) {
      setError(`Subtitle file size exceeds the limit of ${maxSizeMB}MB.`);
      return;
    }

    if (uploadFile.size === 0) {
      setError('Subtitle file is empty (0 bytes).');
      return;
    }

    setIsParsing(true);
    setProgress(10);

    const reader = new FileReader();

    reader.onprogress = (e) => {
      if (e.lengthComputable) {
        // Read file makes up the first 50% of parsing process
        const readPercent = Math.round((e.loaded / e.total) * 40);
        setProgress(10 + readPercent);
      }
    };

    reader.onerror = () => {
      setError('Failed to read subtitle file from disk.');
      setIsParsing(false);
      setProgress(0);
    };

    reader.onload = (e) => {
      const textContent = e.target?.result as string;
      if (!textContent) {
        setError('No readable text content inside the subtitle file.');
        setIsParsing(false);
        setProgress(0);
        return;
      }

      setProgress(50);
      let currentProgress = 50;

      // Simulate parsing visual state (very fast, but shows nice smooth transitions)
      parseIntervalRef.current = window.setInterval(() => {
        currentProgress += 10;
        if (currentProgress >= 100) {
          if (parseIntervalRef.current) {
            window.clearInterval(parseIntervalRef.current);
            parseIntervalRef.current = null;
          }

          try {
            // Auto-detect format
            const detectedFormat = detectSubtitleFormat(textContent, uploadFile.name);

            // Parse text by format
            let parsedSubs: Subtitle[] = [];
            if (detectedFormat === 'srt') {
              parsedSubs = parseSRT(textContent);
            } else if (detectedFormat === 'vtt') {
              parsedSubs = parseVTT(textContent);
            } else if (detectedFormat === 'json') {
              parsedSubs = parseJSON(textContent);
            }

            // Check if parsing result contains anything
            if (parsedSubs.length === 0) {
              throw new Error('Parsing completed, but no subtitle entries were found.');
            }

            // Validate and filter duplicates & empty subtitles
            const seen = new Set<string>();
            const cleanedSubs: Subtitle[] = [];
            let emptyCount = 0;

            for (const sub of parsedSubs) {
              const textCleaned = sub.text.trim();
              if (textCleaned === '') {
                emptyCount++;
                continue; // Skip empty entry
              }

              // Duplicate key consists of start, end, and text
              const duplicateKey = `${sub.start}-${sub.end}-${textCleaned}`;
              if (seen.has(duplicateKey)) {
                continue; // Skip duplicate entry
              }

              seen.add(duplicateKey);
              cleanedSubs.push({
                ...sub,
                text: textCleaned
              });
            }

            if (cleanedSubs.length === 0) {
              if (emptyCount > 0) {
                throw new Error('All subtitles in the file are empty entries.');
              }
              throw new Error('No valid unique subtitles found in the file.');
            }

            setSubtitles(cleanedSubs);
            setFormat(detectedFormat);
            setFile(uploadFile);
            setProgress(100);
            setIsParsing(false);
          } catch (err: any) {
            setError(err.message || 'Malformed subtitle file syntax.');
            setIsParsing(false);
            setProgress(0);
          }
        } else {
          setProgress(currentProgress);
        }
      }, 40);
    };

    // Read as UTF-8
    reader.readAsText(uploadFile, 'UTF-8');
  }, [maxSizeMB]);

  const cancelUpload = useCallback(() => {
    if (parseIntervalRef.current) {
      window.clearInterval(parseIntervalRef.current);
      parseIntervalRef.current = null;
    }
    setIsParsing(false);
    setProgress(0);
    setError('Upload parsing cancelled.');
  }, []);

  return {
    file,
    subtitles,
    format,
    error,
    progress,
    isParsing,
    uploadSubtitle,
    removeSubtitle: cleanUp,
    cancelUpload,
    setSubtitles,
    setFile,
    setFormat,
    setError
  };
}
