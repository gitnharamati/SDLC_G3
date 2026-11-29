CREATE TABLE IF NOT EXISTS checkout_limits (
 client_window TEXT PRIMARY KEY,
 accepted_orders INTEGER NOT NULL CHECK(accepted_orders > 0),
 expires_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS checkout_limits_expiry ON checkout_limits(expires_at);
