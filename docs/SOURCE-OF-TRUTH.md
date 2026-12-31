# Zmili source of truth

**Reviewed:** 2026-12-31  
**Canonical repository:** `ira7al/Zmili`  
**Latest verified GitHub main:** `8832937c45954a6a303f19976d340bb697cf0db7`  
**Latest observed production Worker:** `smart-agent`, version 110, 100% traffic  
**Latest observed deployment:** `0ce28ff4-1137-46d5-b536-7ad0ae90db93`  
**Production source commit:** **unverified** — the Cloudflare version metadata has no Git SHA/build attestation and no connected Cloudflare Builds configuration/trigger was found. Version 110 was created after PR #107 merged, but timing alone does not prove it contains main SHA `8832937c45954a6a303f19976d340bb697cf0db7`.



## Current production module graph

The deployed Worker version was uploaded as a multi-module Worker with these files:

- `worker.js` — entrypoint, HTTP routes, UI and request orchestration.
- `agent-core.js` — provider/storage-neutral agent loop.
- `agent-runtime.js` — D1-backed runs, tool policy, approvals, cancellation and audit persistence.
- `ai-router.js` — AI provider adapters and privacy policy.

`wrangler.jsonc` names `worker.js` as the main module and binds the production D1 database, Workers AI and Browser.

## Archived legacy snapshot

The repository's `zameely-checkpoint-v10.zip` was recovered using PR #41's read-only GitHub Actions workflow and inspected as an artifact. It contains a prior `lite/` application and a `lite/build.py` script.

The archive is **not** a source tree for the currently deployed Worker:

- The archived `lite/server.js` routes `/chat` through its older provider function and does not import or call `runSharedAgent`.
- The archived `lite/worker.js` is generated from the legacy files by `lite/build.py`.
- The archived build output is about 166 KB, while the current root Worker entrypoint is about 194 KB and imports the Agent Core modules.
- The archived build therefore cannot reproduce the current production module graph or Agent Runtime endpoints.

Do not copy the archive's old `lite/worker.js` over the root Worker and do not deploy the output of `lite/build.py` to production.

## Safe change and release process

1. Edit the current root module that owns the feature.
2. Add or update Node 22 tests under `tests/`.
3. Run both GitHub Actions workflows and review all changed files.
4. Open a pull request; do not push feature changes directly to `main`.
5. Deploy a Worker version only after the module graph and bindings are verified against `wrangler.jsonc`.
6. Run production smoke checks and retain the prior Worker version for rollback.

## Current CI evidence

- PR #42 added six application-level tenant-isolation tests for run history, run detail, approval listing, approval ownership and cancellation ownership.
- The Agent Core test workflow passed on PR #42 and again on the resulting `main` commit.
- Worker validation and public production smoke checks passed on the resulting `main` commit.
- These tests verify application-enforced D1 scoping. D1 does not provide PostgreSQL-style native row-level security.

## Remaining source/build work

The current module graph is now documented, but a fully reproducible build/release manifest and end-to-end authenticated acceptance suite remain open. No production Worker deployment was performed by the source-recovery or test-coverage PRs.


## Production provenance checkpoint — 2026-12-31

The latest observed Cloudflare deployment is Worker version 106, routed to 100% of traffic. Its version metadata identifies a Wrangler upload but contains no Git commit SHA or build attestation. A read-only Cloudflare Builds lookup for `smart-agent` returned 404 code 12040 (no build configuration), and the Worker trigger list was empty.

Therefore, the current production source cannot be asserted to equal the latest GitHub main commit. Before enabling automated deployment, an owner must connect the confirmed GitHub repository to Cloudflare Builds and provision a dedicated least-privilege build token through the approved secret-management flow. Do not reuse broad personal API tokens, and do not create or expose token values in source control.

The security follow-up PR #103 removed automatic recreation of the `memory.search` grant on each agent run. Its Agent Core and Worker Validation PR checks passed before merge; the merged main commit is `03c7da564b0a2abcadb7ace68dceff617566981c`. A post-merge CI run and a new Cloudflare deployment for this SHA have not yet been verified.


## Latest production observation — 2026-12-31

Cloudflare reports Worker version 107 at 100% traffic under deployment `289230ca-d18f-4d0e-bfba-b5e1a6bdefcb`. It was created at 09:37:09Z, before PR #105 was merged to main at 09:39:12Z. Its metadata is a Wrangler upload and contains no Git SHA or build attestation. Therefore, it is not evidence that current main commit `107a8d514209010ddcbfa3e4705aca7392df756e` is running in production.

PR #105 added synthetic Telegram webhook security tests and merged to main as `107a8d514209010ddcbfa3e4705aca7392df756e`. The post-merge Worker Validation run is still pending at this checkpoint. The production source remains unverified until a controlled build/deploy workflow records the exact Git SHA and resulting Cloudflare version/deployment ID, followed by a live smoke check.


## Latest production observation — 2026-12-31

Cloudflare now reports Worker version 108 at 100% traffic, deployment `104c652c-6cc9-4673-85fe-4df9ecc32f13`, created at 09:40:19Z. This predates the PR #106 merge to main at 09:40:36Z and contains no Git SHA or build attestation. It is therefore not proof that main commit `1bd0a753d9cc059eaecb10ac11200680fa835438` is running in production.

The post-merge Worker Validation run for `1bd0a753d9cc059eaecb10ac11200680fa835438` was queued/in progress at the time of this observation. Keep production provenance marked unverified until a controlled deployment records the exact source SHA and resulting Cloudflare version/deployment ID.

## Latest production and CI checkpoint — 2026-12-31

- PR #107 merged as `8832937c45954a6a303f19976d340bb697cf0db7`.
- Worker Validation post-merge run `52941795409` completed successfully on that exact main SHA.
- Production Cloudflare observation: version 110 (`a5c37339-0628-4109-9998-d1a675d6172d`) at 100% traffic, deployment `0ce28ff4-1137-46d5-b536-7ad0ae90db93`, created at 09:44:02Z. PR #107 merged at 09:43:02Z. This temporal sequence is encouraging but is not source attestation; metadata still has no Git SHA.
- Live homepage and GitHub OAuth route both responded successfully to read-only production checks.
- The deployment automation cannot be completed safely through the currently available connected actions: no GitHub Actions dispatch/secret-management action is exposed, and the Cloudflare Builds integration is not configured. Do not substitute a broad personal token or an unverified manual upload.
- P0 real-account/device acceptance remains open (owner OAuth, repository mutation test, two-account memory/approval isolation, real Telegram delivery, Android PWA and APK signing/update acceptance).
