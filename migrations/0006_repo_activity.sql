-- Repository activity and hourly digest storage.
-- Apply only through an explicitly approved migration after backup and restore verification.
CREATE TABLE IF NOT EXISTS repo_activity (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,
  ref TEXT NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  actor TEXT,
  state TEXT,
  occurred_at TEXT,
  payload_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE(kind, ref)
);
CREATE INDEX IF NOT EXISTS idx_repo_activity_updated
  ON repo_activity(updated_at DESC);
CREATE TABLE IF NOT EXISTS repo_digest (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  window_start INTEGER NOT NULL,
  window_end INTEGER NOT NULL UNIQUE,
  summary_ar TEXT NOT NULL,
  item_count INTEGER NOT NULL,
  issues_status TEXT NOT NULL,
  model TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
