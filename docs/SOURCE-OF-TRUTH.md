# Zmili source of truth

**Reviewed:** 2026-12-31  
**Production Worker:** `smart-agent`, version 76  
**Production source commit:** `bffb7e76b4d4c81539c921208bfc5ce3ea7142b5`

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
