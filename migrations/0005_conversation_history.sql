-- Per-account durable web conversation history.
-- The runtime also creates this table idempotently for deployments that use lazy schema initialization.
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
