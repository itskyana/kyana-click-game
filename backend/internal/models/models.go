package models

import "time"

type User struct {
	ID           int64     `json:"id"`
	Username     string    `json:"username"`
	Email        string    `json:"email"`
	PasswordHash string    `json:"-"`
	TotalClicks  int64     `json:"total_clicks"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type LeaderboardEntry struct {
	Rank        int64  `json:"rank"`
	UserID      int64  `json:"user_id"`
	Username    string `json:"username"`
	TotalClicks int64  `json:"total_clicks"`
	IsCurrent   bool   `json:"is_current"`
}
