-- Temporary guest sessions are separate from authenticated owner data.
-- Apply only through the protected, additive D1 migration workflow.
CREATE TABLE IF NOT EXISTS guest_sessions (
  token_hash TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL,
  revoked_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_guest_sessions_expiry ON guest_sessions(expires_at);

CREATE TABLE IF NOT EXISTS guest_conversations (
  conversation_id TEXT PRIMARY KEY,
  session_hash TEXT NOT NULL,
  messages_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_guest_conversations_session
  ON guest_conversations(session_hash, updated_at DESC);

CREATE TABLE IF NOT EXISTS guest_usage (
  session_hash TEXT NOT NULL,
  usage_day TEXT NOT NULL,
  requests INTEGER NOT NULL DEFAULT 0,
  tokens INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(session_hash, usage_day)
);
CREATE TABLE IF NOT EXISTS guest_ip_limits (
  ip_hash TEXT NOT NULL,
  usage_day TEXT NOT NULL,
  requests INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(ip_hash, usage_day)
);
