import { create } from 'zustand';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (token: string, user: Partial<User>) => void;
  clearAuth: () => void;
  updateClicks: (totalClicks: number) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  
  setAuth: (token, userData) => {
    localStorage.setItem('token', token);
    set({
      token,
      user: userData as User,
      isAuthenticated: true,
    });
  },
  
  clearAuth: () => {
    localStorage.removeItem('token');
    set({
      token: null,
      user: null,
      isAuthenticated: false,
    });
  },
  
  updateClicks: (totalClicks) => {
    set((state) => ({
      user: state.user ? { ...state.user, total_clicks: totalClicks } : null,
    }));
  },
}));
