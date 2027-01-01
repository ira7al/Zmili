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

## Implemented in the runtime branch

- Added activity-worker.js with an hourly scheduled sync, D1 upsert/deduplication, Workers AI Egyptian-Arabic digest, no-store JSON API and a responsive Arabic activity page.
- Added wrangler.activity.jsonc with Workers AI binding AI, D1 binding DB to smart-db, a private service binding to smart-agent's ActivityBridge entrypoint, workers.dev disabled, preview URLs disabled, and cron 0 * * * *.
- Added tests/activity-worker.test.mjs for normalization, unique kind/ref upserts, missing Issues permission, safe GitHub links, API output and scheduled execution.
- Updated Worker Validation to dry-run the activity Worker configuration and execute the new tests.
- Updated the source-attested production workflow to deploy and verify the activity Worker version, commit marker, D1/AI bindings and 100% traffic after deploying smart-agent.
- This stage intentionally does not change smart-agent's public routing. The next stage adds authenticated /activity and /activity/api delegation only after the activity Worker exists in production.

## Current release gate

The activity Worker is not deployed by a PR preview. It must be deployed using the protected source-attested workflow after this PR is merged. The public /activity path remains inactive until the follow-up route-delegation PR is merged and deployed. The GitHub App's Issues: read permission is not changed by code; issue collection remains explicitly partial until that permission is granted.


## Production GitHub App credential blocker

A read-only D1 inspection of the latest eight ops_discovery_cycles records on 2026-12-31 found all eight in degraded state with zero documents scanned and the same error: github_app_private_key_invalid. This means the existing GITHUB_APP_PRIVATE_KEY binding is present but its value cannot currently be imported as a valid RSA PEM/DER key. The ActivityBridge uses the same GitHub App signing path, so the scheduled repository sync cannot authenticate until the owner updates that Worker secret with a valid private key generated from the GitHub App settings. Never send the PEM in chat, commit it, or log it. No secret was read or changed in this audit.


## Operational checkpoint — 2027-01-01 15:58 UTC

- Cloudflare API confirms `zmili-activity` is now deployed at 100% traffic. It has the hourly Cron, D1 `smart-db`, Workers AI and private `SMART_AGENT` ActivityBridge binding. Earlier notes stating the Worker was not deployed are historical.
- Cloudflare API confirms production `smart-agent` does not yet have the outgoing `ACTIVITY` service binding. PR #186 is still open, so `/activity` and `/activity/api` are not publicly delegated yet.
- PR #186 head `e3f7e00ec7b331765f956d62cebb8015ebf768aa` is mergeable and five checks pass. It guards GET routes using the existing GitHub session/native Bearer auth plus repository-owner authorization.
- D1 has 301 activity rows and 11 digests, but the six latest discovery cycles (15:30–15:55 UTC) are degraded with 0 documents scanned. The current GitHub App installation-token failure is HTTP 422 because the requested permissions are not granted to the installation.
- Owner must grant/approve the minimal `Issues: Read` permission on the existing GitHub App installation. The Worker is designed to report `permission_required` for issue collection while retaining other activity collections; do not add broader permissions.
- Do not merge/deploy PR #186 until the permission gate is cleared and the exact diff/review is current. Then use the protected source-attested workflow, not a direct Cloudflare upload, and verify the `ACTIVITY` binding plus protected route cases.


## Route reconstruction follow-up — 2027-01-01 16:02 UTC
- The earlier PR #186 branch diverged from current main (16 commits behind) and was not merged.
- A clean current-main replacement is draft PR #203: https://github.com/ira7al/Zmili/pull/203. It re-applies the authenticated activity route/service binding and tests on main `3907d43290300a56d93428aec210fbc07a0a6249`.
- CI for PR #203 was queued/in progress at this checkpoint. Do not claim it passed until the actual check runs complete.
- Permission gate remains GitHub App installation-token HTTP 422; owner must approve minimal `Issues: Read`. Keep draft until that gate and current review/CI are clear.


## Activity sync read-only verification — 2027-01-01 16:00 UTC
- D1 contains 322 `repo_activity` rows and 12 `repo_digest` rows.
- Latest digest window ended at 16:00:19 UTC, summarizes 23 changed items, records `issues_status=permission_required`, and used Workers AI model `@cf/meta/llama-3.3-70b-instruct-fp8-fast`. This confirms the scheduled activity collection and Arabic digest path are operating for available repository collections.
- This is distinct from the five-minute operations task-discovery cycle, which remains degraded at 16:00:49 UTC with zero documents scanned due to GitHub App installation-token HTTP 422. Issues collection remains permission-gated.


## Post-merge status — 2027-01-01 16:16 UTC
PR #203 has merged into `main` at `3fe3b8f47c0ce367e02c528867b49d8d6d6fa659`. Source now delegates authenticated owner-only `/activity` requests to the private `zmili-activity` service through the `ACTIVITY` binding. This is not live in production yet: Cloudflare still serves the prior `smart-agent` version without the outgoing binding. Production activation must use the protected source-attested workflow and pass its source/run marker, binding, smoke-test and 100%-traffic checks.


## Latest deployment evidence — 2027-01-01 16:19 UTC
Cloudflare read-only inspection confirms `smart-agent` version 239 has `ACTIVITY -> zmili-activity` and the deployed bundle includes the owner-only activity route. The version is receiving 100% traffic. Its provenance markers still point to old source SHA `57e5d7f...` and run `53084503959`, so do not label it source-attested. PR #206 adds live anonymous/non-GET route smoke tests; a fresh protected workflow run from current main remains required.


## Explicit schema provisioning (safety requirement)

- The Worker runtime does not create or alter D1 tables or indexes. The scheduled sync and API require the pre-provisioned `repo_activity`, `idx_repo_activity_updated`, and `repo_digest` schema.
- The canonical schema is recorded in `migrations/0006_repo_activity.sql`. This file is a migration artifact only; it is not applied automatically by the Worker or CI.
- If the schema is missing, the read API returns HTTP 503 and the scheduled sync logs a bounded failure. Provisioning any production D1 schema requires an independent backup, a successful restore drill, and explicit owner approval.
