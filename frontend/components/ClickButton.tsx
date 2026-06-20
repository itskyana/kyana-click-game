'use client';

import { useState } from 'react';
import { gameAPI } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

export default function ClickButton() {
  const [isClicking, setIsClicking] = useState(false);
  const [error, setError] = useState('');
  const updateClicks = useAuthStore((state) => state.updateClicks);
  const totalClicks = useAuthStore((state) => state.user?.total_clicks || 0);

  const handleClick = async () => {
    if (isClicking) return;

    setIsClicking(true);
    setError('');

    try {
      const { total_clicks } = await gameAPI.click();
      updateClicks(total_clicks);
    } catch (err: any) {
      setError(err.response?.status === 429 ? 'Too fast! Slow down.' : 'Click failed. Try again.');
    } finally {
      setTimeout(() => setIsClicking(false), 100);
    }
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-blue-500/30 blur-2xl" />
        <button
          onClick={handleClick}
          disabled={isClicking}
          className="relative h-40 w-40 rounded-full bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 text-white font-black text-2xl shadow-2xl shadow-blue-500/30 hover:scale-105 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-150 sm:h-48 sm:w-48"
          aria-label="Click to add one point"
        >
          <span className="block text-5xl mb-2">🎯</span>
          CLICK
        </button>
      </div>

      <div className="text-center rounded-2xl bg-gray-50 px-8 py-4 dark:bg-gray-900/60">
        <p className="text-4xl font-black text-gray-900 dark:text-white sm:text-5xl">
          {totalClicks.toLocaleString()}
        </p>
        <p className="mt-1 text-sm font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
          Total Clicks
        </p>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
