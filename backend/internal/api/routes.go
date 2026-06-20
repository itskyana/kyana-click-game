package api

import (
	"click-game/backend/internal/api/handlers"
	"click-game/backend/internal/api/middleware"
	"click-game/backend/internal/websocket"
	"database/sql"
	"net/http"
	"os"

	"github.com/gin-gonic/gin"
	"github.com/redis/go-redis/v9"
)

func SetupRoutes(db *sql.DB, redisClient *redis.Client, hub *websocket.Hub) *gin.Engine {
	r := gin.Default()

	r.Use(func(c *gin.Context) {
		origin := os.Getenv("FRONTEND_ORIGIN")
		if origin == "" {
			origin = "http://localhost:3000"
		}
		c.Writer.Header().Set("Access-Control-Allow-Origin", origin)
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		c.Next()
	})

	authHandler := &handlers.AuthHandler{DB: db, Redis: redisClient, WSHub: hub}
	gameHandler := &handlers.GameHandler{DB: db, Redis: redisClient, WSHub: hub}
	leaderboardHandler := &handlers.LeaderboardHandler{DB: db, Redis: redisClient}

	api := r.Group("/api")
	{
		api.GET("/health", func(c *gin.Context) {
			c.JSON(http.StatusOK, gin.H{"status": "ok"})
		})

		auth := api.Group("/auth")
		{
			auth.POST("/register", authHandler.Register)
			auth.POST("/login", authHandler.Login)
			auth.GET("/me", middleware.AuthRequired(), authHandler.Me)
		}

		game := api.Group("/game")
		game.Use(middleware.AuthRequired())
		{
			game.POST("/click", gameHandler.Click)
			game.GET("/stats", gameHandler.Stats)
		}

		leaderboard := api.Group("/leaderboard")
		{
			leaderboard.GET("/top", leaderboardHandler.GetTop)
			leaderboard.GET("/full", leaderboardHandler.GetFull)
			leaderboard.GET("/user/:id", leaderboardHandler.GetUserPosition)
		}
	}

	r.GET("/ws/leaderboard", websocket.ServeWS(hub))
	r.GET("/ws/game", websocket.ServeWS(hub))

	return r
}
