# Zmili — Delivery Roadmap and Checkpoint

**Updated:** 2026-12-31  
**Production:** https://zmili.irahal.online  
**Runtime:** Cloudflare Worker `smart-agent` · D1 `smart-db`  
**Repository:** https://github.com/ira7al/Zmili

## Verified baseline
- Agent Core, durable runs/steps, approvals, cancellation and audit tables are deployed.
- Public production smoke checks passed; authenticated end-to-end acceptance remains open.
- Acceptance checklist: https://github.com/ira7al/Zmili/issues/26
- Roadmap tracker: https://github.com/ira7al/Zmili/issues/37
- Source-of-truth was reconciled in PR #43: production is the root multi-module Worker graph (`worker.js`, `agent-core.js`, `agent-runtime.js`, `ai-router.js`). The `lite/` folder in checkpoint v10 is a legacy snapshot; its build output omits Agent Core and must not be deployed.
- D1 is SQLite and has no PostgreSQL-style native RLS. Enforce tenant isolation in server-side queries using authenticated identity, with cross-user negative tests.
- GitLab connection resolves to an old empty project `zmilivn1/zmilivn`; do not treat it as the Zmili mirror without owner confirmation.
- Gmail profile lookup returned no connected profile data. Namecheap capability currently verified only for domain availability checks.

## Latest verified progress (2026-12-31)
- PR #41 added a read-only workflow to recover the archived source; the artifact extraction passed. Inspection proved the archived `lite/` build is legacy and cannot reproduce current production Agent Core.
- PR #42 merged six D1-mock tests for user-scoped run history/detail, approval listing/ownership and cancellation ownership. Agent Core CI passed on the PR and on `main`.
- Worker validation and production public smoke checks passed on the resulting `main` commit `8d218383c5ff39e27e09452bfc08464f0aa49450`.
- These are code/test/documentation improvements only; no production Worker deployment or D1 migration was performed in these PRs.
- P0 remains open: authenticated GitHub OAuth, repository write flow, memory CRUD with two real users, approvals, Telegram, PWA offline and APK signing still need end-to-end evidence.

## Phases

### P0 — Production acceptance and source of truth
Complete authenticated GitHub login/session, repository listing, branch/file/PR, memory CRUD and isolation, approvals/denials, cancellation, Telegram, PWA and APK tests. Commit reproducible editable source and build scripts. Close issue #26 only with test evidence.

### P1 — Tenant isolation and Cloudflare security
Centralize authorization helpers; scope every user-owned query by server-authenticated user ID. Add cross-user denial tests for sessions, memories, runs, steps, approvals, tokens, usage and audit events. Add least-privilege grants, revocation, payload-bound expiring approvals, idempotency, rate limits, audit retention and emergency disable. Review Cloudflare roles, token scopes, Access policies, service credentials, recovery and rotation. D1 isolation is application-enforced, not native RLS.

### P2 — In-app connectors
Use a common contract: connect, status, capabilities, scopes, consent, actions, revoke, health and audit.
- Cloudflare: Workers, D1, KV/R2/Queues, logs and deployments; privileged deploy/DNS changes require approval.
- GitHub: repositories, branches, files, PRs, issues, Actions and security status.
- GitLab Beta: confirm correct target project before enabling.
- Gmail: read/search/draft first; send/delete/forward only with explicit approval.
- Notion: scoped search/read/create/update.
- Namecheap: expand beyond availability checks only when authenticated supported APIs are available.
- Deep Research: cited sources, publication/retrieval timestamps, language and freshness.
- Coder/App Developer/Web Developer: controlled planning, review, build and test workflows.

### P3 — Durable orchestration
Persist queued/running/waiting_for_approval/retrying/completed/failed/cancelled states, stage checkpoints, hashes, connector call IDs, approvals, retries, resume cursors and artifacts. Add restart recovery, deadlines, cancellation, deduplication, quotas and per-user budgets. Separate planner, policy engine, executor, memory and reporting.

### P4 — Multilingual product
Arabic RTL and English LTR first, then extensible locale packs. Translate UI, errors, notifications, email templates and reports; localize dates/numbers. Do not claim a language is supported until it passes layout and content tests.

### P5 — In-app development studio
Project dashboard for roadmap, tasks, branches, commits, CI, reviews, deployments and release notes. Propose patches on branches, test and scan before PR, use staging before production, and verify rollback and post-deploy smoke tests.

### P6 — Observability
Provider usage, latency, errors, cost estimates and quotas; redacted logs/traces, alerts, connector health, backup/restore drills and operational dashboards.

### P7 — Release readiness
Threat model, privacy/data-flow review, accessibility, performance, mobile/PWA, localization and regression tests. Reproducible signed artifacts, staged rollout, rollback validation and operator runbook.

## Safety and execution rules
- Never place secrets in chat, source control, prompts or logs.
- Make external data sharing visible and provider-scoped.
- Require approval for deployments, DNS changes, email sending, repository merges and destructive operations.
- Mark phases complete only with linked PR/commit, passing CI and actual acceptance evidence.
- Update this checkpoint and GitHub issue #37 after each meaningful stage.
