# Zmili production checkpoint — 2026-12-31 22:24 EET

## Scope and source of truth

- Repository: `ira7al/Zmili`
- Production domain: `https://zmili.irahal.online`
- Primary Worker: `smart-agent`
- D1: `smart-db`
- This is an evidence checkpoint, not a claim that the platform is complete.

## Verified repository state

- PR #183 is **merged**, not open. Merge commit: `3f1388a18e4e92a7eb909bb34dcff9d450f55b9b`.
- PR #183 adds the private `zmili-activity` Worker source, `wrangler.activity.jsonc`, hourly schedule `0 * * * *`, D1 tables `repo_activity` / `repo_digest`, Workers AI Egyptian-Arabic digest, and a protected deployment step.
- PR #183 pull-request CI evidence: Agent Core run #419 and Worker Validation run #460 both completed successfully on PR head `010c142d46c61093bc629b743626414cd65b09eb`.
- PR #182 remains merged and provides the private read-only `ActivityBridge` RPC entrypoint in `smart-agent`.
- The Expo PKCE mobile authentication PR #181 remains merged. Device-level Android acceptance is still open.

## Verified Cloudflare state at checkpoint

- `smart-agent` latest observed version: **191**, with the latest deployment assigning **100%** traffic to that version.
- Version 191 metadata still carries stale `ZMILI_BUILD_COMMIT=7c120728e5419672aa2ddee57990e528131a7754` and `ZMILI_BUILD_RUN_ID=direct-cloudflare-api-20261231-1528`. These are not source-attested markers for the current main commit.
- Version 191 has no `ACTIVITY` / `ACTIVITY_WORKER` service binding.
- Cloudflare account inventory returns **404 Worker does not exist** for `zmili-activity` versions and deployments.
- Read-only D1 inspection found neither `repo_activity` nor `repo_digest` in `smart-db`.
- Therefore PR #183 is merged and its CI passed, but the activity Worker is **not deployed**, its hourly cron is not active, and public `/activity` is not available through the production router.
- No direct Cloudflare API deployment was performed as a substitute for the protected source-attested workflow.

## P0 blocker: GitHub App private key

The latest eight `ops_discovery_cycles` rows are all `degraded`, with zero documents scanned, zero candidates, zero imported tasks, and error `github_app_private_key_invalid`.

This is a server-side secret-format/validity blocker. The secret value was not read, printed, changed, or copied.

**Owner action:** In the existing Zmili GitHub App settings, generate/download a valid unencrypted RSA private key in PEM format, then update only the Cloudflare Worker secret `GITHUB_APP_PRIVATE_KEY` for `smart-agent`. Keep the PEM private; never paste it into ChatGPT, Git, documentation, issues, or logs. Do not change App ID, Installation ID, OAuth credentials, or permissions as part of this action.

The same GitHub App signing path is used by the private ActivityBridge, so the key blocker prevents both scheduled repository discovery and activity synchronization.

## P0 deployment sequence

1. Owner updates `GITHUB_APP_PRIVATE_KEY` securely in Cloudflare.
2. Owner dispatches [Deploy Zmili production (source-attested)](https://github.com/ira7al/Zmili/actions/workflows/deploy-production.yml) from `main`, sets `confirm_production=deploy`, and approves the protected `production` environment if prompted.
3. Verify that the workflow deploys `smart-agent` and `zmili-activity`, that both version markers equal the exact workflow SHA/run ID, and that each Worker has the intended bindings and 100% traffic.
4. Verify the next five-minute discovery cycle is healthy and scans records; verify the next hourly activity cycle creates the two D1 tables, stores normalized events and writes an Arabic digest.
5. Only after the private activity Worker exists, implement and merge a separate authenticated `/activity` and `/activity/api` delegation through a service binding in `smart-agent`. Preserve GitHub-cookie and native Bearer session authentication and repository-owner authorization. Never expose the activity Worker directly.
6. Exercise owner-only access and anonymous/cross-user denial in production.

The connected GitHub tools available in this session do not expose workflow dispatch. The production workflow therefore was not triggered by this checkpoint. Do not bypass it with direct Cloudflare uploads.

## Other acceptance gates still open

- Real GitHub OAuth login, reload persistence, logout, and rejection of revoked sessions.
- Real repository listing, harmless branch/file change and PR through the Zmili UI.
- Two independent user accounts proving memory, mission, run, approval and tool-grant isolation.
- Real Telegram delivery and replay/deduplication.
- Android PWA install, offline launch and update.
- Expo app on a physical Android device: PKCE login, SecureStore persistence, restore, API access and revoke.
- Production APK signed with the original key and verified upgrade compatibility.
- Actual multi-agent collaboration and durable pause/resume, not role labels or planning UI alone.
- Accessibility, performance, low-memory WebGL/reduced-motion and backup/rollback rehearsal.

## Objective progress

Keep the existing evidence-ledger baseline at **65.0% (26/40)**. PR #183 contributes merged code and passing CI, but contributes no production-acceptance credit until the activity Worker is deployed, its hourly sync is observed, and the protected authenticated route is verified. Do not count documentation, a plan, an unmerged PR, CI alone, or a deployment without matching source markers as completed acceptance.

## Safety invariants

- No secrets in chat, Git, docs, logs, or issue comments.
- No GitHub App scope expansion; Issues: read remains a separate owner decision.
- No external AI data-policy changes.
- No DNS changes, destructive D1 migrations, data deletion, force-push, branch deletion, or replacement APK signing key.
- Preserve the existing `smart-agent` domain router and all healthy auth/workspace routes.
- Roll back route delegation first if the activity UI/API fails; retain activity data and schema.
