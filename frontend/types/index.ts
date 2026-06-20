export interface User {
  id: number;
  username: string;
  email: string;
  total_clicks: number;
  created_at: string;
  updated_at: string;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: number;
  username: string;
  total_clicks: number;
  is_current: boolean;
}

export interface AuthResponse {
  token: string;
  user_id: number;
  username: string;
  total_clicks?: number;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

export interface LoginData {
  username: string;
  password: string;
}
