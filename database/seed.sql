-- Seed data untuk testing
-- Password untuk semua user: password123

INSERT INTO users (username, email, password_hash, total_clicks) VALUES
('player1', 'player1@example.com', '$2a$10$rqQZ9J9Z9Z9Z9Z9Z9Z9Z9eBqZ9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z', 1000),
('player2', 'player2@example.com', '$2a$10$rqQZ9J9Z9Z9Z9Z9Z9Z9Z9eBqZ9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z', 850),
('player3', 'player3@example.com', '$2a$10$rqQZ9J9Z9Z9Z9Z9Z9Z9Z9eBqZ9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z', 720),
('player4', 'player4@example.com', '$2a$10$rqQZ9J9Z9Z9Z9Z9Z9Z9Z9eBqZ9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z', 680),
('player5', 'player5@example.com', '$2a$10$rqQZ9J9Z9Z9Z9Z9Z9Z9Z9eBqZ9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z', 650)
ON CONFLICT (username) DO NOTHING;
