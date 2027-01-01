-- Explicitly provision operations approvals and durable execution primitives.
-- Apply only through the reviewed migration workflow. Never run DDL from request handlers.

CREATE TABLE IF NOT EXISTS ops_tasks (
  task_id TEXT PRIMARY KEY, user_id TEXT NOT NULL, source TEXT NOT NULL, source_id TEXT NOT NULL,
  title TEXT NOT NULL, description TEXT NOT NULL,
  priority TEXT NOT NULL CHECK(priority IN ('P0','P1','P2','P3')),
  status TEXT NOT NULL DEFAULT 'proposed', assignee TEXT NOT NULL,
  files_json TEXT NOT NULL, plan_json TEXT NOT NULL, tests_json TEXT NOT NULL,
  source_url TEXT, approval_status TEXT NOT NULL DEFAULT 'not_requested',
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL,
  UNIQUE(user_id,source,source_id)
);
CREATE INDEX IF NOT EXISTS idx_ops_tasks_owner_status
  ON ops_tasks(user_id,status,priority,updated_at DESC);

CREATE TABLE IF NOT EXISTS ops_task_events (
  event_id TEXT PRIMARY KEY, task_id TEXT NOT NULL, user_id TEXT NOT NULL,
  actor TEXT NOT NULL, event_type TEXT NOT NULL, details_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ops_task_events_owner
  ON ops_task_events(user_id,task_id,created_at DESC);

CREATE TABLE IF NOT EXISTS ops_task_approvals (
  approval_id TEXT PRIMARY KEY, task_id TEXT NOT NULL, user_id TEXT NOT NULL,
  payload_json TEXT NOT NULL, payload_hash TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('pending','approved','rejected','expired')),
  created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL, decided_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_ops_task_approvals_owner
  ON ops_task_approvals(user_id,status,created_at DESC);

CREATE TABLE IF NOT EXISTS durable_tasks (
  task_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  task_type TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('queued','running','retry_wait','succeeded','failed','dead_letter','cancelled')),
  stage TEXT NOT NULL DEFAULT 'queued',
  checkpoint_json TEXT NOT NULL DEFAULT '{}',
  retry_count INTEGER NOT NULL DEFAULT 0,
  max_retries INTEGER NOT NULL DEFAULT 5,
  available_at INTEGER NOT NULL,
  lease_owner TEXT,
  lease_expires_at INTEGER,
  last_error TEXT,
  result_json TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  completed_at INTEGER,
  UNIQUE(user_id,idempotency_key)
);
CREATE INDEX IF NOT EXISTS idx_durable_tasks_claim
  ON durable_tasks(status,available_at,created_at);
CREATE INDEX IF NOT EXISTS idx_durable_tasks_owner
  ON durable_tasks(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_durable_tasks_lease
  ON durable_tasks(status,lease_expires_at);

CREATE TABLE IF NOT EXISTS durable_task_events (
  event_id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  stage TEXT,
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_durable_task_events_owner
  ON durable_task_events(user_id,task_id,created_at DESC);

CREATE TABLE IF NOT EXISTS durable_task_dead_letters (
  task_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  task_type TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  checkpoint_json TEXT NOT NULL,
  retry_count INTEGER NOT NULL,
  last_error TEXT,
  failed_at INTEGER NOT NULL,
  replayed_at INTEGER
);

INSERT INTO tool_registry(name,risk,description,enabled,updated_at)
VALUES
 ('memory.search','read','Search the current user private notes',1,unixepoch()*1000),
 ('memory.save','write','Save a private note after explicit approval',1,unixepoch()*1000)
ON CONFLICT(name) DO NOTHING;
