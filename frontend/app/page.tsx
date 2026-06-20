'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ClickButton from '@/components/ClickButton';
import Leaderboard from '@/components/Leaderboard';
import { AppHeader, LoadingScreen } from '@/components/layout';
import { Container } from '@/components/ui';
import { authAPI } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

export default function Home() {
  const router = useRouter();
  const { user, isAuthenticated, setAuth, clearAuth } = useAuthStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }

      try {
        const userData = await authAPI.me();
        setAuth(token, userData);
      } catch {
        clearAuth();
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router, setAuth, clearAuth]);

  const handleLogout = () => {
    clearAuth();
    router.push('/login');
  };

  if (loading) return <LoadingScreen />;
  if (!isAuthenticated || !user) return null;

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#dbeafe,_transparent_28%),radial-gradient(circle_at_bottom_right,_#f3e8ff,_transparent_24%)] py-4 dark:bg-[radial-gradient(circle_at_top_left,_#1e3a8a,_transparent_26%),radial-gradient(circle_at_bottom_right,_#581c87,_transparent_22%)] sm:py-6">
      <Container>
        <AppHeader user={user} onLogout={handleLogout} />

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          <section className="rounded-2xl border border-white/70 bg-white/80 p-6 shadow-lg backdrop-blur-xl dark:border-gray-700/70 dark:bg-gray-900/80 sm:p-8 lg:min-h-[620px]">
            <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center text-center">
              <p className="mb-3 rounded-full bg-blue-100 px-4 py-1 text-sm font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                Live click battle
              </p>
              <h2 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white sm:text-5xl">
                Tap fast. Climb higher.
              </h2>
              <p className="mt-4 max-w-xl text-gray-600 dark:text-gray-300">
                Every valid click adds one point. Leaderboard updates realtime across players.
              </p>
              <div className="mt-10">
                <ClickButton />
              </div>
            </div>
          </section>

          <aside className="flex justify-center lg:sticky lg:top-28">
            <Leaderboard limit={5} showMore />
          </aside>
        </div>
      </Container>
    </main>
  );
}
