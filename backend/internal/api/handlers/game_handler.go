package handlers

import (
	"click-game/backend/internal/websocket"
	"context"
	"database/sql"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/redis/go-redis/v9"
)

type GameHandler struct {
	DB    *sql.DB
	Redis *redis.Client
	WSHub *websocket.Hub
}

func (h *GameHandler) Click(c *gin.Context) {
	userID := c.GetInt64("user_id")
	username := c.GetString("username")

	// Rate limiting: max 10 clicks per second
	ctx := context.Background()
	key := "rate_limit:" + strconv.FormatInt(userID, 10) + ":clicks"
	count, err := h.Redis.Incr(ctx, key).Result()
	if err == nil {
		if count == 1 {
			h.Redis.Expire(ctx, key, time.Second)
		}
		if count > 10 {
			c.JSON(http.StatusTooManyRequests, gin.H{"error": "rate limit exceeded"})
			return
		}
	}

	// Update DB
	var newTotal int64
	err = h.DB.QueryRow(`
		UPDATE users SET total_clicks = total_clicks + 1, updated_at = NOW()
		WHERE id = $1
		RETURNING total_clicks
	`, userID).Scan(&newTotal)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update clicks"})
		return
	}

	// Update Redis leaderboard
	h.Redis.ZAdd(ctx, "leaderboard:global", redis.Z{
		Score:  float64(newTotal),
		Member: strconv.FormatInt(userID, 10),
	})

	// Broadcast update via WebSocket
	if h.WSHub != nil {
		h.WSHub.Broadcast <- websocket.Message{
			Type: "click_update",
			Data: map[string]interface{}{
				"user_id":      userID,
				"username":     username,
				"total_clicks": newTotal,
			},
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"total_clicks": newTotal,
	})
}

func (h *GameHandler) Stats(c *gin.Context) {
	userID := c.GetInt64("user_id")

	var totalClicks int64
	err := h.DB.QueryRow(`SELECT total_clicks FROM users WHERE id = $1`, userID).Scan(&totalClicks)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch stats"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"total_clicks": totalClicks,
	})
}
