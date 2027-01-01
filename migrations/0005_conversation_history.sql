-- Per-account durable web conversation history.
-- Apply explicitly through the reviewed migration path after backup/restore readiness.
-- The application request path must never create or alter this schema.
CREATE TABLE IF NOT EXISTS conversation_history (
  conversation_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  messages_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id, conversation_id)
);

CREATE INDEX IF NOT EXISTS idx_conversation_history_owner_updated
  ON conversation_history(user_id, updated_at DESC);
