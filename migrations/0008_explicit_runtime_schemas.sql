-- Explicit schema for mobile auth, workflow/team, mission control and operations.
-- All tables are additive. Apply through the reviewed migration workflow only.

CREATE TABLE IF NOT EXISTS mobile_auth_flows (
  state_hash TEXT PRIMARY KEY, app_state TEXT NOT NULL, code_challenge TEXT NOT NULL,
  redirect_uri TEXT NOT NULL, expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS mobile_auth_codes (
  code_hash TEXT PRIMARY KEY, uid TEXT NOT NULL, name TEXT NOT NULL,
  code_challenge TEXT NOT NULL, app_state TEXT NOT NULL, expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS mobile_sessions (
  token_hash TEXT PRIMARY KEY, uid TEXT NOT NULL, name TEXT NOT NULL,
  expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL, revoked_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_mobile_sessions_uid ON mobile_sessions(uid,expires_at);

CREATE TABLE IF NOT EXISTS workflow_drafts (
  draft_id TEXT PRIMARY KEY, user_id TEXT NOT NULL, name TEXT NOT NULL,
  definition_json TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_workflow_drafts_owner_updated
  ON workflow_drafts(user_id,updated_at DESC);

CREATE TABLE IF NOT EXISTS team_runs (
  run_id TEXT PRIMARY KEY, user_id TEXT NOT NULL, goal TEXT NOT NULL, status TEXT NOT NULL,
  plan_json TEXT NOT NULL, summary TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_team_runs_owner_created ON team_runs(user_id,created_at DESC);
CREATE TABLE IF NOT EXISTS team_artifacts (
  artifact_id TEXT PRIMARY KEY, run_id TEXT NOT NULL, user_id TEXT NOT NULL,
  agent_role TEXT NOT NULL, title TEXT NOT NULL, content TEXT NOT NULL,
  status TEXT NOT NULL, created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_team_artifacts_owner_run
  ON team_artifacts(user_id,run_id,created_at);

CREATE TABLE IF NOT EXISTS ops_plan_executions (
  approval_id TEXT PRIMARY KEY, task_id TEXT NOT NULL, user_id TEXT NOT NULL,
  payload_json TEXT NOT NULL, payload_hash TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('pending','executing','executed','failed','expired')),
  created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL, decided_at INTEGER,
  branch_name TEXT, commit_sha TEXT, pr_number INTEGER, pr_url TEXT, error TEXT
);
CREATE INDEX IF NOT EXISTS idx_ops_plan_executions_owner
  ON ops_plan_executions(user_id,status,created_at DESC);

CREATE TABLE IF NOT EXISTS missions (
  mission_id TEXT PRIMARY KEY, user_id TEXT NOT NULL, title TEXT NOT NULL,
  status TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_missions_user ON missions(user_id,updated_at DESC);
CREATE TABLE IF NOT EXISTS mission_tasks (
  task_id TEXT PRIMARY KEY, mission_id TEXT NOT NULL, user_id TEXT NOT NULL,
  title TEXT NOT NULL, description TEXT NOT NULL, status TEXT NOT NULL,
  position INTEGER NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_mission_tasks_owner
  ON mission_tasks(user_id,mission_id,position);

CREATE TABLE IF NOT EXISTS repair_proposals (
  proposal_id TEXT PRIMARY KEY, user_id TEXT NOT NULL, run_id TEXT NOT NULL,
  summary TEXT NOT NULL, evidence_json TEXT NOT NULL, status TEXT NOT NULL,
  created_at INTEGER NOT NULL, decided_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_repair_proposals_owner
  ON repair_proposals(user_id,status,created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_repair_proposals_owner_run
  ON repair_proposals(user_id,run_id);

CREATE TABLE IF NOT EXISTS usage_ledger (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL, run_id TEXT NOT NULL UNIQUE,
  provider TEXT NOT NULL, model TEXT, input_tokens INTEGER NOT NULL, output_tokens INTEGER NOT NULL,
  total_tokens INTEGER NOT NULL, estimated_cost_usd REAL, created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_usage_owner ON usage_ledger(user_id,created_at DESC);
CREATE TABLE IF NOT EXISTS sandbox_runs (
  sandbox_id TEXT PRIMARY KEY, user_id TEXT NOT NULL, name TEXT NOT NULL, status TEXT NOT NULL,
  input_json TEXT NOT NULL, result_json TEXT NOT NULL, created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS ops_cycles (
  cycle_id TEXT PRIMARY KEY, status TEXT NOT NULL, checks_json TEXT NOT NULL, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS ops_discovery_cycles (
  cycle_id TEXT PRIMARY KEY, status TEXT NOT NULL, documents_scanned INTEGER NOT NULL,
  candidates_found INTEGER NOT NULL, tasks_imported INTEGER NOT NULL, tree_truncated INTEGER NOT NULL,
  error TEXT, created_at INTEGER NOT NULL
);
