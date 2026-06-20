'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { leaderboardAPI } from '@/lib/api';
import { connectWebSocket, disconnectWebSocket } from '@/lib/websocket';
import { useAuthStore } from '@/lib/store';
import type { LeaderboardEntry } from '@/types';

interface Props {
  limit?: number;
  showMore?: boolean;
}

export default function Leaderboard({ limit = 10, showMore = true }: Props) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const { leaderboard } = await leaderboardAPI.getTop(limit);
        let nextEntries = leaderboard;

        if (user?.id && !leaderboard.some((entry) => entry.user_id === user.id)) {
          try {
            const currentUserPosition = await leaderboardAPI.getUserPosition(user.id);
            nextEntries = [...leaderboard, { ...currentUserPosition, is_current: true }];
          } catch (error) {
            console.error('Failed to fetch current user position:', error);
          }
        }

        setEntries(nextEntries);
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
  }, [limit, user?.id]);

  if (loading) {
    return (
      <div className="w-full max-w-md rounded-2xl border border-white/70 bg-white/80 backdrop-blur-xl p-6 shadow-lg dark:border-gray-700/70 dark:bg-gray-900/80">
        <div className="flex items-center justify-center py-8">
          <div className="h-8 w-8 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-white/70 bg-white/80 backdrop-blur-xl shadow-lg dark:border-gray-700/70 dark:bg-gray-900/80">
      <div className="border-b border-gray-200 px-6 py-5 dark:border-gray-700">
        <h2 className="flex items-center gap-2 text-2xl font-bold text-gray-900 dark:text-white">
          <span className="text-3xl">🏆</span>
          Top {limit}
        </h2>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
          Live leaderboard
        </p>
      </div>

      <div className="space-y-2 px-4 py-4">
        {entries.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
            No players yet. Be the first!
          </p>
        ) : (
          entries.map((entry) => {
            const isCurrentUser = user?.id === entry.user_id;
            const rankIcon = entry.rank === 1 ? '👑' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : null;

            return (
              <div
                key={entry.user_id}
                className={`flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition-all sm:px-4 sm:py-4 ${
                  isCurrentUser
                    ? 'bg-blue-100 ring-2 ring-blue-500 dark:bg-blue-950/60 dark:ring-blue-400'
                    : 'bg-gray-50 hover:bg-gray-100 dark:bg-gray-800/60 dark:hover:bg-gray-800'
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-base font-bold text-gray-700 shadow-sm dark:bg-gray-700 dark:text-gray-200 sm:h-10 sm:w-10 sm:text-lg">
                    {rankIcon || `#${entry.rank}`}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-900 dark:text-white sm:text-base">
                      {entry.username}
                      {isCurrentUser && <span className="ml-1 text-blue-600 dark:text-blue-400 sm:ml-2">🔵</span>}
                    </p>
                  </div>
                </div>
                <p className="shrink-0 text-base font-bold text-gray-900 dark:text-white sm:text-lg">
                  {entry.total_clicks.toLocaleString()}
                </p>
              </div>
            );
          })
        )}
      </div>

      {showMore && (
        <div className="border-t border-gray-200 px-4 py-4 dark:border-gray-700">
          <Link
            href="/leaderboard"
            className="block rounded-xl bg-blue-600 py-3 text-center text-sm font-semibold text-white transition-all hover:bg-blue-700 hover:shadow-lg sm:text-base"
          >
            View Full Leaderboard →
          </Link>
        </div>
      )}
    </div>
  );
}
