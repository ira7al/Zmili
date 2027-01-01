# Explicit database schema policy

ZMILI request handlers and scheduled handlers must not create or alter database schema at runtime. Schema changes belong in numbered SQL migrations reviewed and applied separately.

## Migration 0008
`0008_explicit_runtime_schemas.sql` provisions the tables used by mobile OAuth, workflow drafts, team orchestration, operations plan approvals, mission control, usage metering, sandbox history and scheduled operations monitoring.

## Runtime behavior
The modules now issue read-only `SELECT 1 FROM <table> LIMIT 0` probes and fail closed if a required table is absent. This prevents an application request from silently changing schema or partially initializing a database.

## Covered modules
- `mobile-auth.js`
- `workflow-drafts.js`
- `team-orchestrator.js`
- `ops-plan-execution.js`
- `mission-control.js`
- `ops-manager.js`
- `ops-scheduled-discovery.js`
- `worker.js` token, memory/event and approval helpers

## Activation
This PR is source-only. Migration 0008 must be applied to isolated staging before deploying these modules there. Production requires a separate export, tested restore to an isolated database, and an explicit production migration/deployment approval. No migration in this PR is automatically applied.
