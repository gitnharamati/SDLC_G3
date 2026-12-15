ALTER TABLE notifications ADD COLUMN max_attempts INTEGER NOT NULL DEFAULT 4;
ALTER TABLE notifications ADD COLUMN retry_requested_at TEXT;
ALTER TABLE notifications ADD COLUMN retry_requested_by TEXT NOT NULL DEFAULT '';
