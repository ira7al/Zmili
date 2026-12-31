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


## Authenticated public route delegation (pending deployment gate)

- The follow-up route branch adds a service binding named ACTIVITY from smart-agent to zmili-activity.
- smart-agent forwards only GET /activity and /activity/* requests after validating the existing GitHub cookie/native Bearer session and confirming the repository owner identity. Anonymous requests redirect to GitHub login; other accounts receive 403; a missing Worker binding returns 503.
- The activity Worker has no workers.dev URL, preview URL or direct public route. The existing custom-domain smart-agent remains the only public entry point; it delegates the protected path over the service binding.
- The branch adds tests for anonymous redirect, non-owner denial, owner forwarding, missing binding, non-GET rejection and robots exclusion.
- Do not merge or deploy this route binding until Cloudflare confirms zmili-activity exists and the GitHub App private key has been repaired. Otherwise the smart-agent production build could point at a missing Worker or route users to an activity service that cannot authenticate to GitHub.
