# Zmili repository activity worker

## Architecture

- Public entry is /activity and /activity/api, protected by the existing GitHub cookie or native Bearer session and the repository-owner boundary in smart-agent.
- A separate zmili-activity Worker will own the activity UI, D1 persistence and Workers AI summaries.
- smart-agent exposes a private read-only ActivityBridge RPC entrypoint. The activity Worker calls it through a Cloudflare service binding; the bridge is not a public HTTP route and does not return provider tokens.
- The bridge mints short-lived GitHub App installation tokens scoped to repository ira7al/Zmili, requesting Contents read and Pull requests read. Issues are requested separately with Issues read. If the installation does not have Issues read, the worker returns the other collections and records issuesStatus=permission_required; it does not widen permissions.
- The activity Worker will bind the existing D1 database smart-db and Workers AI, run an hourly cron, and store normalized repository events with UNIQUE(kind,ref).

## Data model

- repo_activity: normalized branch, commit, pull request and issue records; kind + ref are unique; payload_json stores only bounded normalized fields.
- repo_digest: hourly Egyptian-Arabic digest, item count, model and time window.

## Security

- Private repository data is served only after smart-agent authenticates the caller and checks repository ownership.
- The internal bridge uses a WorkerEntrypoint RPC service binding, not a public URL or a spoofable CF-Worker header.
- No secrets, GitHub tokens, or provider credentials are returned or logged.
- D1 isolation is application-enforced; D1 does not provide PostgreSQL-style row-level security.
- The GitHub App must have Issues: read for issue collection. This repository change does not change GitHub App permissions.

## Staged rollout

1. Deploy the RPC bridge in smart-agent without changing public routing.
2. Deploy zmili-activity with D1, Workers AI and the hourly cron; keep it private from public routes.
3. Add a protected /activity* delegation in smart-agent through the service binding, then verify the page, API, scheduled sync, and source-attested deployments.
4. Keep rollback by reverting the route delegation first, then the activity Worker config; do not delete D1 tables or rows.

## Verification

tests/activity-bridge.test.mjs checks the private snapshot RPC, bounded GitHub data, and graceful handling when Issues read is not granted. Synthetic tests are not production account acceptance.