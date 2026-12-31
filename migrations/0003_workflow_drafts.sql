CREATE TABLE IF NOT EXISTS workflow_drafts (
  draft_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  definition_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_workflow_drafts_owner_updated
  ON workflow_drafts(user_id, updated_at DESC);
