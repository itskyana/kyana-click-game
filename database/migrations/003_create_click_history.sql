-- Create click history table (optional, untuk analytics)
CREATE TABLE IF NOT EXISTS click_history (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    clicks_count INTEGER NOT NULL DEFAULT 1,
    clicked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_click_history_user_id ON click_history(user_id);
CREATE INDEX IF NOT EXISTS idx_click_history_clicked_at ON click_history(clicked_at DESC);
