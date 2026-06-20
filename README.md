# Click Game

Game sederhana berbasis web untuk berkompetisi mengumpulkan skor sebanyak mungkin dengan menekan tombol klik.

## 🎯 Fitur

- Pemain dapat membuat akun dan masuk ke aplikasi
- Pemain dapat menekan tombol utama untuk menambah skor
- Skor pemain tampil langsung di halaman permainan
- Daftar pemain terbaik tampil di halaman utama
- Posisi pemain sendiri ditandai agar mudah dilihat
- Halaman leaderboard menampilkan daftar ranking pemain
- Tampilan nyaman digunakan di desktop maupun mobile

## 🚀 Tech Stack

**Frontend:**
- Next.js 14+ (App Router)
- TypeScript
- Tailwind CSS
- Native WebSocket
- Zustand (State Management)

**Backend:**
- Golang 1.25+
- Gin Framework
- JWT Authentication
- Gorilla WebSocket
- Bcrypt Password Hashing

**Database:**
- PostgreSQL 16
- Redis 7

**Infrastructure:**
- Docker & Docker Compose
- Multi-stage builds

## 📦 Quick Start

### Menggunakan Docker (Recommended)

```bash
# Clone repository
git clone https://github.com/itskyana/click-game.git
cd click-game

# Jalankan semua services
docker-compose -f docker/docker-compose.yml up --build

# Akses aplikasi
# Frontend: http://localhost:3000
# Backend: http://localhost:8080
```

### Development Lokal

**Requirements:**
- Node.js 22+
- Go 1.25+
- PostgreSQL 16
- Redis 7

**Backend:**
```bash
cd backend
cp .env.example .env
go mod download
go run cmd/server/main.go
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

**Database:**
```bash
# Jalankan migrations
psql -h localhost -U clickgame -d clickgame < database/migrations/001_create_users.sql
psql -h localhost -U clickgame -d clickgame < database/migrations/002_create_sessions.sql
psql -h localhost -U clickgame -d clickgame < database/migrations/003_create_click_history.sql
```

## 📁 Struktur Project

```
click-game/
├── backend/              # Go REST API + WebSocket
│   ├── cmd/server/       # Main application
│   ├── internal/         # Business logic
│   │   ├── api/          # HTTP handlers & routes
│   │   ├── auth/         # JWT authentication
│   │   ├── models/       # Data models
│   │   └── websocket/    # WebSocket hub
│   └── pkg/              # Shared utilities
├── frontend/             # Next.js application
│   ├── app/              # App router pages
│   ├── components/       # React components
│   │   ├── layout/       # Layout components
│   │   └── ui/           # Reusable UI components
│   ├── lib/              # API client & WebSocket
│   └── types/            # TypeScript types
├── database/             # SQL migrations
└── docker/               # Docker configs
```

## 🔒 Security

- JWT token authentication dengan expiry
- Bcrypt password hashing (cost 10)
- Rate limiting per user (10 clicks/second)
- Server-side click validation
- CORS configuration
- SQL injection prevention (parameterized queries)

## 🌐 API Endpoints

### Authentication
```
POST   /api/auth/register    # Register user baru
POST   /api/auth/login       # Login user
GET    /api/auth/me          # Get user info (protected)
```

### Game
```
POST   /api/game/click       # Submit click (protected, rate limited)
GET    /api/game/stats       # Get user statistics (protected)
```

### Leaderboard
```
GET    /api/leaderboard/top              # Top N players (?limit=10)
GET    /api/leaderboard/full             # Full list (?page=1&limit=50)
GET    /api/leaderboard/user/:id         # User position
```

### WebSocket
```
WS     /ws/leaderboard       # Realtime leaderboard updates
WS     /ws/game              # Realtime game events
```

**WebSocket Events:**
- `click_update`: User melakukan click
- `new_user`: User baru register

## ⚙️ Environment Variables

**Backend** (`.env`):
```env
PORT=8080
DATABASE_URL=postgres://clickgame:clickgame@localhost:5432/clickgame?sslmode=disable
REDIS_ADDR=localhost:6379
JWT_SECRET=your-secret-key
FRONTEND_ORIGIN=http://localhost:3000
```

**Frontend** (`.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_WS_URL=ws://localhost:8080
```

## 🐳 Docker Services

Docker Compose menjalankan 4 services dalam 1 network:

- **clickgame-postgres**: PostgreSQL database
- **clickgame-redis**: Redis cache & leaderboard
- **clickgame-backend**: Go API server
- **clickgame-frontend**: Next.js app

## 🧪 Testing

**Frontend:**
```bash
cd frontend
npm run build    # TypeScript validation
npm run lint     # ESLint check
```

**Backend:**
```bash
cd backend
go build ./cmd/server    # Compile check
go test ./...            # Run tests
```

## 📝 License

MIT License - see [LICENSE](LICENSE) for details

## 👨‍💻 Author

[itskyana](https://github.com/itskyana)

---

**⭐ Star repository ini jika berguna!**
