'use client';

import React, { useState, useMemo } from 'react';
import { Subtitle } from '../types/subtitle';
import { formatTime } from '../utils/formatTime';

export interface SubtitleTableProps {
  subtitles: Subtitle[];
}

export default function SubtitleTable({ subtitles }: SubtitleTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  // Filter subtitles based on search query
  const filteredSubtitles = useMemo(() => {
    if (!searchQuery.trim()) return subtitles;
    const query = searchQuery.toLowerCase();
    return subtitles.filter(
      sub =>
        sub.text.toLowerCase().includes(query) ||
        sub.id.toLowerCase().includes(query) ||
        formatTime(sub.start, 'display').includes(query) ||
        formatTime(sub.end, 'display').includes(query)
    );
  }, [subtitles, searchQuery]);

  // Handle page resets when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, pageSize]);

  // Calculate pagination details
  const totalItems = filteredSubtitles.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  
  const paginatedSubtitles = useMemo(() => {
    const startIdx = (currentPage - 1) * pageSize;
    return filteredSubtitles.slice(startIdx, startIdx + pageSize);
  }, [filteredSubtitles, currentPage, pageSize]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm transition-all duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-100 font-sans">Subtitle List</h3>
          <p className="text-xs text-zinc-500 mt-0.5">Parsed timing entries and text records</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {/* Search bar */}
          <div className="relative flex-1 sm:w-64 min-w-[200px]">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Search text or timestamps..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors shadow-inner"
            />
          </div>

          {/* Page size controller */}
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="px-2.5 py-1.5 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:border-indigo-500 transition-colors"
          >
            <option value={20}>20 Rows</option>
            <option value={50}>50 Rows</option>
            <option value={100}>100 Rows</option>
            <option value={200}>200 Rows</option>
          </select>
        </div>
      </div>

      {/* Subtitles Table Wrapper */}
      <div className="overflow-x-auto w-full -mx-6 sm:mx-0 border border-zinc-100 dark:border-zinc-850 sm:rounded-xl">
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 text-xs font-semibold uppercase tracking-wider border-b border-zinc-200/60 dark:border-zinc-800">
              <th className="py-3.5 px-4 w-16 text-center">Index</th>
              <th className="py-3.5 px-4 w-32">Start</th>
              <th className="py-3.5 px-4 w-32">End</th>
              <th className="py-3.5 px-4 w-24">Duration</th>
              <th className="py-3.5 px-5">Text</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-sm font-medium">
            {paginatedSubtitles.length > 0 ? (
              paginatedSubtitles.map((sub, idx) => {
                const duration = Math.max(0, sub.end - sub.start);
                const displayIndex = (currentPage - 1) * pageSize + idx + 1;
                
                return (
                  <tr
                    key={sub.id + idx}
                    className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/10 transition-colors text-zinc-700 dark:text-zinc-300 group"
                  >
                    <td className="py-3 px-4 text-center font-mono text-xs text-zinc-500 dark:text-zinc-500">
                      {displayIndex}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                      {formatTime(sub.start, 'display')}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                      {formatTime(sub.end, 'display')}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-zinc-500 dark:text-zinc-550">
                      {duration.toFixed(3)}s
                    </td>
                    <td className="py-3 px-5 break-words max-w-md">
                      <p
                        dir="auto"
                        className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed font-sans"
                      >
                        {sub.text}
                      </p>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5} className="py-12 text-center text-sm text-zinc-500 dark:text-zinc-500 font-normal">
                  No records match your query. Try a different search term.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination control footer */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-2 border-t border-zinc-100 dark:border-zinc-800 pt-4">
          <div className="text-xs text-zinc-500">
            Showing <span className="font-semibold text-zinc-800 dark:text-zinc-200">
              {Math.min(totalItems, (currentPage - 1) * pageSize + 1)}
            </span> to <span className="font-semibold text-zinc-800 dark:text-zinc-200">
              {Math.min(totalItems, currentPage * pageSize)}
            </span> of <span className="font-semibold text-zinc-800 dark:text-zinc-200">{totalItems}</span> matching entries
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePageChange(1)}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-transparent transition-all"
              title="First Page"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
              </svg>
            </button>
            
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-650 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-transparent transition-all flex items-center gap-1"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              Prev
            </button>

            <span className="text-xs text-zinc-600 dark:text-zinc-400 px-2 font-semibold">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-650 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-transparent transition-all flex items-center gap-1"
            >
              Next
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>

            <button
              onClick={() => handlePageChange(totalPages)}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-transparent transition-all"
              title="Last Page"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
