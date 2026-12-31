# Zmili source of truth

**Reviewed:** 2026-12-31  
**Latest observed production Worker:** `smart-agent`, version 95, 100% traffic  
**Latest observed deployment:** `2b0807c1-def5-42b9-ba79-94702fd56835` (2026-12-31T01:17:21Z)  
**Source attribution:** Cloudflare deployment metadata does not identify a Git commit. The latest verified `main` commit at review time is `cbc6766897828b87d7e50a4c620166c48cc0b3f5`; do not claim version 95 is built from that SHA without a deployment-to-commit record.

## Current production module graph

The deployed Worker is managed as a multi-module Worker with these repository modules:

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
7. Record the source commit SHA in deployment annotations or release metadata so a deployed version can be tied to an exact reviewed commit.

## Current CI and production evidence

- The latest verified `main` commit at review time is `cbc6766897828b87d7e50a4c620166c48cc0b3f5` (PR #86: start and GitHub login CTA click handling).
- PR #87 adds splash fallback and all three GitHub sign-in CTA regression assertions. Its Worker Validation run `52877986500` passed, including a live production HTML check for HTTP 200 and the expected handlers. PR #87 remains open; the CI result is not a merge or a complete browser/OAuth acceptance test.
- PR #85 adds rejection tests for tampered approval hashes, unapproved tools, malformed JSON and unsafe memory content. Its Worker Validation run `52876229100` passed. PR #85 remains open; these tests use an in-memory D1 test double and do not prove a production D1 write.
- The latest observed Cloudflare deployment is version 95 at 100% traffic. Its metadata does not identify a source commit, so the exact source-to-deployment relationship remains unverified.
- These tests verify application-enforced D1 scoping. D1 does not provide PostgreSQL-style native row-level security.

## Remaining source/build and acceptance work

A fully reproducible build/release manifest and authenticated production acceptance suite remain open. Issue #26 tracks real two-account OAuth/session, repository workflow, memory CRUD/isolation, approval lifecycle, Telegram, PWA, APK and source/release acceptance. Do not close it based on synthetic tests or public-page smoke checks alone.
