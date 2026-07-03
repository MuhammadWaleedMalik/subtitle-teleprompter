'use client';

import React, { useRef, useEffect, useCallback } from 'react';

interface ScrollingTextProps {
  text: string;
  scrollSpeed: number; // px per second
  fontSize: number; // rem
  mirrorMode: boolean;
  isScrolling: boolean;
  onScrollEnd?: () => void;
  className?: string;
}

export default function ScrollingText({
  text,
  scrollSpeed,
  fontSize,
  mirrorMode,
  isScrolling,
  onScrollEnd,
  className = '',
}: ScrollingTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const cancelScroll = useCallback(() => {
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    lastTimeRef.current = null;
  }, []);

  const tick = useCallback(
    (timestamp: number) => {
      if (!containerRef.current) return;

      if (lastTimeRef.current === null) {
        lastTimeRef.current = timestamp;
      }

      const delta = (timestamp - lastTimeRef.current) / 1000; // seconds
      lastTimeRef.current = timestamp;

      const pixelsToScroll = scrollSpeed * delta;
      containerRef.current.scrollTop += pixelsToScroll;

      // Detect end of scroll
      const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
      if (scrollTop + clientHeight >= scrollHeight - 2) {
        cancelScroll();
        onScrollEnd?.();
        return;
      }

      animationRef.current = requestAnimationFrame(tick);
    },
    [scrollSpeed, cancelScroll, onScrollEnd]
  );

  // Start/stop scroll based on isScrolling
  useEffect(() => {
    if (isScrolling) {
      lastTimeRef.current = null;
      animationRef.current = requestAnimationFrame(tick);
    } else {
      cancelScroll();
    }

    return () => cancelScroll();
  }, [isScrolling, tick, cancelScroll]);

  // Reset scroll position when text changes
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [text]);

  const paragraphs = text
    .split(/\n/)
    .reduce<string[][]>((acc, line) => {
      if (line.trim() === '') {
        acc.push([]);
      } else {
        if (acc.length === 0) acc.push([]);
        acc[acc.length - 1].push(line);
      }
      return acc;
    }, [[]])
    .filter(p => p.length > 0);

  return (
    <div
      ref={containerRef}
      className={`overflow-y-hidden select-none scroll-smooth ${className}`}
      style={{
        transform: mirrorMode ? 'scaleX(-1)' : undefined,
        WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)',
        maskImage: 'linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)',
      }}
    >
      {/* Leading padding so text starts below the visible area */}
      <div style={{ paddingTop: '40%' }} />

      {paragraphs.map((lines, pIdx) => (
        <p
          key={pIdx}
          className="text-white text-center leading-relaxed font-medium mb-8 px-8"
          style={{ fontSize: `${fontSize}rem` }}
        >
          {lines.join(' ')}
        </p>
      ))}

      {/* Trailing padding so last line scrolls fully into view */}
      <div style={{ paddingBottom: '60%' }} />
    </div>
  );
}
