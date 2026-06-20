'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { leaderboardAPI } from '@/lib/api';
import { connectWebSocket, disconnectWebSocket } from '@/lib/websocket';
import { useAuthStore } from '@/lib/store';
import { Button, Container } from '@/components/ui';
import type { LeaderboardEntry } from '@/types';

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    const fetchLeaderboard = async () => {
      try {
        const data = await leaderboardAPI.getFull(page, 50);
        setEntries(data.leaderboard);
        setTotalPages(data.total_pages);
      } catch (error) {
        console.error('Failed to fetch leaderboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();

    const ws = connectWebSocket('/ws/leaderboard', (message) => {
      if (message.type === 'click_update' || message.type === 'new_user') {
        fetchLeaderboard();
      }
    });

    return () => {
      disconnectWebSocket();
    };
  }, [page, isAuthenticated, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="h-12 w-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#dbeafe,_transparent_28%),radial-gradient(circle_at_bottom_right,_#f3e8ff,_transparent_24%)] py-4 dark:bg-[radial-gradient(circle_at_top_left,_#1e3a8a,_transparent_26%),radial-gradient(circle_at_bottom_right,_#581c87,_transparent_22%)] sm:py-6">
      <Container size="md">
        <header className="mb-6 rounded-2xl border border-white/70 bg-white/80 backdrop-blur-xl p-5 shadow-lg dark:border-gray-700/70 dark:bg-gray-900/80">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="sm" onClick={() => router.push('/')}>
              ← Back to Game
            </Button>
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
                🏆 Full Leaderboard
              </h1>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                All players ranked
              </p>
            </div>
            <div className="w-24" />
          </div>
        </header>

        <div className="rounded-2xl border border-white/70 bg-white/80 backdrop-blur-xl shadow-lg dark:border-gray-700/70 dark:bg-gray-900/80">
          <div className="space-y-2 px-4 py-4">
            {entries.map((entry) => {
              const isCurrentUser = user?.id === entry.user_id;
              const rankIcon = entry.rank === 1 ? '👑' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : null;

              return (
                <div
                  key={entry.user_id}
                  className={`flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition-all sm:px-4 sm:py-4 ${
                    isCurrentUser
                      ? 'bg-blue-100 ring-2 ring-blue-500 dark:bg-blue-950/60 dark:ring-blue-400'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-800/60'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-base font-bold text-gray-700 shadow-sm dark:bg-gray-700 dark:text-gray-200 sm:h-12 sm:w-12 sm:text-lg">
                      {rankIcon || `#${entry.rank}`}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-gray-900 dark:text-white sm:text-base">
                        {entry.username}
                        {isCurrentUser && <span className="ml-1 text-xs sm:ml-2 sm:text-sm">(You) 🔵</span>}
                      </p>
                    </div>
                  </div>
                  <p className="shrink-0 text-lg font-bold text-gray-900 dark:text-white sm:text-xl">
                    {entry.total_clicks.toLocaleString()}
                  </p>
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-3 border-t border-gray-200 px-4 py-5 dark:border-gray-700">
              <Button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                variant="secondary"
                size="sm"
              >
                Previous
              </Button>
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300 sm:text-sm">
                Page {page} of {totalPages}
              </span>
              <Button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                variant="secondary"
                size="sm"
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </Container>
    </main>
  );
}
