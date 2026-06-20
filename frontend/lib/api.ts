import axios from 'axios';
import type { AuthResponse, RegisterData, LoginData, User, LeaderboardEntry } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor untuk menambahkan token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await api.post('/api/auth/register', data);
    return response.data;
  },

  login: async (data: LoginData): Promise<AuthResponse> => {
    const response = await api.post('/api/auth/login', data);
    return response.data;
  },

  me: async (): Promise<User> => {
    const response = await api.get('/api/auth/me');
    return response.data;
  },
};

// Game API
export const gameAPI = {
  click: async (): Promise<{ total_clicks: number }> => {
    const response = await api.post('/api/game/click');
    return response.data;
  },

  stats: async (): Promise<{ total_clicks: number }> => {
    const response = await api.get('/api/game/stats');
    return response.data;
  },
};

// Leaderboard API
export const leaderboardAPI = {
  getTop: async (limit: number = 10): Promise<{ leaderboard: LeaderboardEntry[] }> => {
    const response = await api.get(`/api/leaderboard/top?limit=${limit}`);
    return response.data;
  },

  getFull: async (page: number = 1, limit: number = 50): Promise<{
    leaderboard: LeaderboardEntry[];
    page: number;
    limit: number;
    total_users: number;
    total_pages: number;
  }> => {
    const response = await api.get(`/api/leaderboard/full?page=${page}&limit=${limit}`);
    return response.data;
  },

  getUserPosition: async (userId: number): Promise<LeaderboardEntry> => {
    const response = await api.get(`/api/leaderboard/user/${userId}`);
    return response.data;
  },
};

export default api;
