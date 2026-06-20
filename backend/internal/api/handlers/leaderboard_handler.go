package handlers

import (
	"click-game/backend/internal/models"
	"context"
	"database/sql"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/redis/go-redis/v9"
)

type LeaderboardHandler struct {
	DB    *sql.DB
	Redis *redis.Client
}

func (h *LeaderboardHandler) GetTop(c *gin.Context) {
	limitStr := c.DefaultQuery("limit", "10")
	limit, _ := strconv.Atoi(limitStr)
	if limit <= 0 || limit > 100 {
		limit = 10
	}

	ctx := context.Background()
	results, err := h.Redis.ZRevRangeWithScores(ctx, "leaderboard:global", 0, int64(limit-1)).Result()

	var leaderboard []models.LeaderboardEntry
	if err == nil && len(results) > 0 {
		// Use Redis cache
		for i, z := range results {
			userID, _ := strconv.ParseInt(z.Member.(string), 10, 64)
			var username string
			h.DB.QueryRow(`SELECT username FROM users WHERE id = $1`, userID).Scan(&username)

			leaderboard = append(leaderboard, models.LeaderboardEntry{
				Rank:        int64(i + 1),
				UserID:      userID,
				Username:    username,
				TotalClicks: int64(z.Score),
			})
		}
	} else {
		// Fallback to DB
		rows, err := h.DB.Query(`
			SELECT id, username, total_clicks,
			       ROW_NUMBER() OVER (ORDER BY total_clicks DESC) as rank
			FROM users
			ORDER BY total_clicks DESC
			LIMIT $1
		`, limit)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch leaderboard"})
			return
		}
		defer rows.Close()

		for rows.Next() {
			var entry models.LeaderboardEntry
			rows.Scan(&entry.UserID, &entry.Username, &entry.TotalClicks, &entry.Rank)
			leaderboard = append(leaderboard, entry)
		}
	}

	c.JSON(http.StatusOK, gin.H{"leaderboard": leaderboard})
}

func (h *LeaderboardHandler) GetFull(c *gin.Context) {
	pageStr := c.DefaultQuery("page", "1")
	limitStr := c.DefaultQuery("limit", "50")

	page, _ := strconv.Atoi(pageStr)
	limit, _ := strconv.Atoi(limitStr)
	if page <= 0 {
		page = 1
	}
	if limit <= 0 || limit > 100 {
		limit = 50
	}

	offset := (page - 1) * limit

	rows, err := h.DB.Query(`
		SELECT id, username, total_clicks,
		       ROW_NUMBER() OVER (ORDER BY total_clicks DESC) as rank
		FROM users
		ORDER BY total_clicks DESC
		LIMIT $1 OFFSET $2
	`, limit, offset)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch leaderboard"})
		return
	}
	defer rows.Close()

	var leaderboard []models.LeaderboardEntry
	for rows.Next() {
		var entry models.LeaderboardEntry
		rows.Scan(&entry.UserID, &entry.Username, &entry.TotalClicks, &entry.Rank)
		leaderboard = append(leaderboard, entry)
	}

	var total int
	h.DB.QueryRow(`SELECT COUNT(*) FROM users`).Scan(&total)

	c.JSON(http.StatusOK, gin.H{
		"leaderboard": leaderboard,
		"page":        page,
		"limit":       limit,
		"total_users": total,
		"total_pages": (total + limit - 1) / limit,
	})
}

func (h *LeaderboardHandler) GetUserPosition(c *gin.Context) {
	userIDStr := c.Param("id")
	userID, err := strconv.ParseInt(userIDStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid user ID"})
		return
	}

	var entry models.LeaderboardEntry
	err = h.DB.QueryRow(`
		WITH ranked AS (
			SELECT id, username, total_clicks,
			       ROW_NUMBER() OVER (ORDER BY total_clicks DESC) as rank
			FROM users
		)
		SELECT rank, id, username, total_clicks
		FROM ranked WHERE id = $1
	`, userID).Scan(&entry.Rank, &entry.UserID, &entry.Username, &entry.TotalClicks)

	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, gin.H{"error": "user not found"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch user position"})
		return
	}

	c.JSON(http.StatusOK, entry)
}
