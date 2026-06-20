import { Button } from '@/components/ui';
import type { User } from '@/types';

interface AppHeaderProps {
  user: User;
  onLogout: () => void;
}

export function AppHeader({ user, onLogout }: AppHeaderProps) {
  return (
    <header className="sticky top-4 z-10 mb-6 rounded-2xl border border-white/70 bg-white/80 backdrop-blur-xl shadow-lg dark:border-gray-700/70 dark:bg-gray-900/80">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 text-2xl shadow-lg shadow-blue-500/25">
            🎯
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
              Click Game
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Playing as <span className="font-semibold">{user.username}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <div className="rounded-xl bg-blue-50 px-4 py-2 text-right dark:bg-blue-950/40">
            <p className="text-xs font-medium uppercase tracking-wide text-blue-700 dark:text-blue-300">
              Score
            </p>
            <p className="text-lg font-bold text-blue-900 dark:text-blue-100">
              {user.total_clicks?.toLocaleString() ?? 0}
            </p>
          </div>
          <Button variant="danger" size="sm" onClick={onLogout}>
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}
