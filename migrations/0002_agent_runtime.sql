-- Durable Agent runtime tables; every user-scoped row is keyed by user_id.
CREATE TABLE IF NOT EXISTS agent_runs(run_id TEXT PRIMARY KEY,user_id TEXT NOT NULL,channel TEXT NOT NULL,conversation_id TEXT,goal TEXT NOT NULL,status TEXT NOT NULL,answer TEXT,cancel_requested INTEGER NOT NULL DEFAULT 0,created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS idx_agent_runs_user ON agent_runs(user_id,created_at DESC);
CREATE TABLE IF NOT EXISTS agent_steps(id INTEGER PRIMARY KEY AUTOINCREMENT,run_id TEXT NOT NULL,user_id TEXT NOT NULL,step_index INTEGER NOT NULL DEFAULT -1,event_type TEXT NOT NULL,tool_name TEXT,status TEXT,details_json TEXT NOT NULL DEFAULT '{}',created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS idx_agent_steps_run ON agent_steps(run_id,id);
CREATE TABLE IF NOT EXISTS tool_registry(name TEXT PRIMARY KEY,risk TEXT NOT NULL,description TEXT NOT NULL,enabled INTEGER NOT NULL DEFAULT 1,updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS tool_grants(user_id TEXT NOT NULL,tool_name TEXT NOT NULL,scope TEXT NOT NULL,revoked_at INTEGER,created_at INTEGER NOT NULL,PRIMARY KEY(user_id,tool_name,scope));
CREATE TABLE IF NOT EXISTS agent_approvals(approval_id TEXT PRIMARY KEY,user_id TEXT NOT NULL,run_id TEXT NOT NULL,tool_name TEXT NOT NULL,payload_json TEXT NOT NULL,payload_hash TEXT NOT NULL,status TEXT NOT NULL,created_at INTEGER NOT NULL,expires_at INTEGER NOT NULL,decided_at INTEGER);
CREATE INDEX IF NOT EXISTS idx_agent_approvals_user ON agent_approvals(user_id,status,created_at DESC);
CREATE TABLE IF NOT EXISTS audit_events(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id TEXT NOT NULL,run_id TEXT NOT NULL,event_type TEXT NOT NULL,details_json TEXT NOT NULL,created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS idx_audit_events_user ON audit_events(user_id,created_at DESC);
