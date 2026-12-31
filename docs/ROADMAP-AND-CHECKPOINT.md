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


## Latest checkpoint — 60% verified (2026-12-31)

**Progress: 24/40 units = 60%.** This is a weighted delivery checkpoint, not a claim that the whole product is production-complete. Each unit is counted only after a merged PR and passing CI; release-audit units additionally require a successful production workflow run.

### Newly verified units since the 50% checkpoint

1. **Memory API tenant isolation — PR #69**
   - Main squash commit: `b06d70667a6770a64cd35b7661cde564f9b4849e`.
   - Worker tests prove two synthetic GitHub sessions see only their own memory and event rows; create/delete operations are owner-scoped.
   - Cross-user delete attempt leaves the other user's row untouched.
   - Legacy PR approval API listing and claim are scoped to the authenticated owner.
   - Main Worker Validation run `52871388790`: success.

2. **Tool grant tenant isolation — PR #70**
   - Main squash commit: `bd63945067a0a1925fbfdcd8013e43c2f89c70ae`.
   - Tests prove grant listing is filtered by user ID, revocation affects only that user's grant, and the audit event records the same owner.
   - Main Agent Core run `52871895647` and Worker Validation run `52871895560`: success.

3. **Protected-route release probes — PR #72**
   - Main squash commit: `2ce8baabbe0cc49c8456ec2eea2af89bb5bc8414`.
   - Read-only probes expect 401 from memory, agent, integrations, admin and repository APIs, and 302 from the login-protected upgrade page.
   - Main Worker Validation run `52872147195`: success.

4. **Release workflow URL normalization hardening — PR #74**
   - Main squash commit: `43ae549c0704b623bbf096e05fb0e624df195e70`.
   - Fixed a Cloudflare upload validation issue and added an exact regression assertion.
   - Main Worker Validation run `52872713319`: success.
   - This is a hardening fix within the release-audit unit; it is not counted as a fifth progress unit.

### Production evidence

- Main application Worker `smart-agent` is version **92**, 100% traffic; version ID `1bffd2f1-c442-4763-b367-d15960daa44a`, deployment ID `9205cc0b-82b6-4707-844d-bfda5e5626ce`.
- Public Arabic page `/about`, homepage, `robots.txt` and `sitemap.xml` were checked live and returned HTTP 200.
- The sitemap lists only the public homepage and `/about`; robots disallows private application routes.
- Release Audit Worker version **3** is deployed at 100% traffic; version ID `bcb8713e-5e5d-4f5b-a56a-2ca4ab342ba4`, deployment ID `76be2792-7e3b-449e-a1fa-65a4b39fb074`.
- Production audit instance `audit-prod-20261231-003` completed with `ok=true`: 15 D1 tables, no missing required tables or indexes, public routes HTTP 200, protected APIs HTTP 401, and `/upgrade` HTTP 302.
- D1 remains SQLite without PostgreSQL-native RLS; isolation is enforced in application queries and tests.

### Remaining blockers — not counted as complete

- Issue #26 remains open: authenticated real-user end-to-end acceptance for GitHub repository operations, memory CRUD with two real accounts, approvals, Telegram, Android PWA/offline, signed APK and reproducible release acceptance.
- Google Search Console recognizes only the domain property `sc-domain:irahal.online`; both `https://zmili.irahal.online/` and `/about` are currently “unknown to Google”. The Zmili sitemap is live but has not been submitted to Search Console. The connector is read-only and cannot submit it.
- GitLab Beta has no confirmed owned Zmili project; Google Ads/Meta have no connected ad accounts; Gmail profile lookup returned no profile data. The Google Calendar AI Analyst exists but is read-only and in its free test.
- Cloudflare account review found one Super Administrator member and a single owner-email Access policy. The GitHub App installation is selected for all 10 repositories; the application itself enforces owner-only access to `ira7al/Zmili`. Review least privilege before narrowing installation scope.
- Current production AI settings are `AI_ROUTER_MODE=live` and `AI_DATA_POLICY=allow_external`; Cloudflare AI is enabled while OpenAI, Anthropic and Hugging Face are not configured. No privacy setting or secret was changed in this checkpoint.

### Next work after the 60% target

Prioritize real-user acceptance with a dedicated test account, GitHub App least-privilege review, Google sitemap submission, and implementation of actual in-app adapters (not merely ChatGPT handoffs). Do not mark Issue #26 complete until its end-to-end acceptance evidence exists.


## Command Center & Trust / Security design — 2026-12-31

**Design spec:** [docs/COMMAND-CENTER-TRUST-SECURITY.md](COMMAND-CENTER-TRUST-SECURITY.md)

Zmili's differentiator is coordinated work by specialized agents under an accountable coordinator, with scoped shared memory, explicit authorization, and an inspectable audit trail. This is a design direction, not a claim that multi-agent collaboration or workspace memory is already implemented.

### Product surfaces
- Command Center: overview, task queue/timeline, agent roles, collaboration/handoffs, shared memory, approvals, audit/activity, workspace and trust settings.
- Trust & Security: identity and membership, least-privilege grants, risk tiers, payload-bound one-time approvals, audit visibility, connector revocation, pause/emergency controls.
- Collaboration: coordinator plus bounded researcher/builder/reviewer/verifier roles; explicit subtask dependencies, minimal handoff context, independent verification.

### Architecture constraints
- Reuse current Agent Core/Runtime, D1 run/step/approval/grant/audit records, and existing cancellation; do not rewrite stable modules.
- Preserve the current personal-memory contract. Shared memory is a separate, opt-in workspace-scoped store with item-level ACLs and provenance; never global across users.
- Agent roles are policy profiles, not privileged identities. Effective capabilities are the intersection of human grants, workspace policy, task delegation, and tool scopes.
- Start with a read-only Command Center slice. Do not add D1 schema or new execution privileges in Slice A.
- Introduce additive workspace/assignment/memory tables only in later slices, with tenant-isolation tests and rollback-compatible migrations.
- Keep D1 SQLite; application-enforced isolation must be tested explicitly. Do not claim native RLS.

### Delivery order
A. Read-only Command Center using existing run/step/approval/grant/audit endpoints.  
B. Trust & Security visibility and exact approval payload preview.  
C. Workspace membership and separate shared-memory store.  
D. Coordinator and bounded specialist delegation with durable handoffs and verification.  
E. Production hardening, threat model, prompt-injection/escalation tests, recovery, and authenticated acceptance.

### Current checkpoint correction
The historical 60% section above remains as a dated checkpoint. The latest project tracker currently records 62.5% (25/40); this design document and roadmap update do not increase that verified implementation percentage. No feature in this design is counted complete until merged code, passing CI, and acceptance evidence exist.


## Latest verified implementation checkpoint — 2026-12-31 11:18 UTC

- Main HEAD: `f10be9734d3b50cbd63f5339429dd62cd115d919`.
- Command Center design (PR #116), read-only implementation (PR #118), Mission Control (PR #119), transactional/404 route hardening (PR #121), and full dashboard views (PR #123) are merged.
- Cloudflare build `110775cb-cdd9-4dd9-87c9-dbf39309549d` succeeded for exact commit `f10be9734d3b50cbd63f5339429dd62cd115d919`; Worker version 123 receives 100% production traffic under deployment `576a21cb-22a8-4ac9-9385-07194d98a6a1`.
- Live anonymous checks confirm both private pages redirect to GitHub OAuth. Authenticated browser acceptance is still open.
- Implemented now: read-only Command Center views, audit feed, personal-memory graph, local-only workflow drafts, per-user Mission Control tasks, explicit repair proposal decisions, token usage ledger, dry-run sandbox, and hardened same-origin/tenant-scoped APIs.
- Still design-only or pending: actual coordinator/specialist multi-agent execution, workspace shared memory with ACLs, persistent executable workflows, automatic code repair, real billing reconciliation, and owner-run production acceptance.
- Keep objective progress at **62.5% (25/40)** until the remaining acceptance gates in issue #26 are proven.


## Security hardening checkpoint — 2026-12-31 11:24 UTC

- PR #125 merged audit/step-history secret redaction and historical-read sanitization.
- 141 Agent Core tests passed; Worker Validation passed.
- Cloudflare Build `83dbaa82-7025-4725-ba0c-38044f0e2dc6` succeeded for `9d08db6b17e883dc30242f0d0081cf80d3e66298`; production Worker version 125 is at 100% traffic.
- Live anonymous probes verify protected-page redirects and 401 responses from private APIs.
- Objective progress remains **62.5% (25/40)** pending authenticated owner acceptance in issue #26.


## Comprehensive production audit checkpoint — 2026-12-31 12:07 UTC

- Current main runtime commit: `3bc1e7130e6eca11be7bb926f346f17aeed283a8`.
- PR #127 fixed the Agent Core provider callback argument order for web and Telegram; this resolves the live provider adapter mismatch. Agent Core, AI Router and Worker Validation passed.
- PR #128 fixed the mobile start overlay with explicit navigation, button semantics, and touch feedback. It is included in the current production version.
- PR #129 sanitizes legacy self-healing evidence before persistence, removes raw answer fields, redacts secrets in failure summaries, and selects only the latest step record per failed run.
- PR #130 stopped storing the optional owner API key in browser localStorage and clears the legacy `zk` value on page load.
- PR #131 excludes `/command-center` and `/mission` from robots indexing.
- Latest CI: Agent Core **145 tests passed, 0 failed**; AI Router checks passed; Worker Validation passed.
- Cloudflare Workers Build `d7684696-97bc-4bf3-a176-bb782a5be6da` succeeded for exact main commit `3bc1e7130e6eca11be7bb926f346f17aeed283a8`.
- Production `smart-agent` version **132** is at **100% traffic**, deployment `3a25b460-4f1d-4fe6-92d7-3bc49cd00206`.
- Live anonymous smoke checks: homepage loads; Command Center and Mission Control redirect to GitHub OAuth; `/agent/audit` and `/mission/api` return 401; robots.txt disallows the private dashboard paths.
- The start screen remains an OAuth entry point. The actual owner Android tap/login flow still needs a device retest.
- Authenticated acceptance remains open: real owner OAuth session, live chat/provider response, GitHub App repository read/write/PR, memory CRUD and two-account isolation, approval lifecycle, Telegram delivery, Android PWA install/offline, and a production-signed APK/update.
- The current APK workflow is debug-only test artifact, not a production signed release.
- Shared workspace memory, real coordinator/specialist multi-agent execution, and durable long-running workflow orchestration remain planned; they are not counted as implemented.
- Objective progress remains **62.5% (25/40)** until owner acceptance and evidence are complete.


## Telegram regression checkpoint — 2026-12-31 15:05 UTC

- Production main HEAD is `dc8411f571a306e61b217d164598bf53eb46cd7b`; PR #145 (PWA public-shell offline fallback) is merged.
- Cloudflare Worker `smart-agent` deployment `541b399b-8b7a-4dcd-940d-ee8c3f303e94` is active at 100% traffic; deployed version ID `174c32a6-e603-48c9-b0ee-ce1b071f7537`. The custom domain `zmili.irahal.online` is attached.
- Read-only D1 inspection found exactly two historical Telegram agent runs failed with `messages is not iterable`: 2026-12-30 23:29:19 UTC and 2026-12-31 10:25:10 UTC. Both precede the current v146 deployment.
- Current main source wires Telegram through `bindAgentAsk(env, ask)` into `runSharedAgent`; the adapter test exists at `tests/agent-provider-adapter.test.mjs`. This is consistent with the earlier callback-argument-order correction, but is not proof of a live Telegram reply.
- A post-deployment D1 query found **zero** Telegram agent runs after the v146 deployment timestamp. Real Telegram message/reply acceptance therefore remains open.
- CI now explicitly runs the provider-adapter contract test in addition to webhook security tests. This checkpoint branch contains no runtime behavior change; it must not be described as a Telegram production fix.
- Objective progress remains **65.0% (26/40)**; no percentage increase is claimed from this documentation/CI wiring alone.
- GitLab connector discovery returned no visible projects for the connected account, so no GitLab push or mirror is evidenced in this checkpoint.
- Remaining owner/device gates: real Telegram private-message reply and replay test; Android standalone/offline/update acceptance; two real account isolation; in-product GitHub branch/file/PR flow; production APK signed with the original keystore; actual coordinator/specialist delegation and scoped shared workspace memory.


## Consolidated checkpoint — 2026-12-31 20:24 UTC

- PR #181 (mobile PKCE OAuth/Expo) merged; four CI workflows passed; exact Cloudflare build deployed Worker 189.
- PR #182 (private GitHub ActivityBridge RPC) merged; four CI workflows passed; exact Cloudflare build deployed Worker 190.
- PR #183 (private hourly activity Worker source, D1/Workers AI/cron, tests and protected deploy workflow) merged as `3f1388a18e4e92a7eb909bb34dcff9d450f55b9b`. Agent Core and Worker Validation passed; Cloudflare Build `4a878a39-6592-4125-a68c-a141cf31de2f` deployed the existing smart-agent Worker 191 from the exact main commit. The separate zmili-activity Worker is not yet deployed; /activity remains inactive.
- The latest eight ops_discovery_cycles rows are degraded with `github_app_private_key_invalid`. Owner must update the existing Cloudflare secret securely with a valid RSA PEM/DER key before repository discovery or activity sync can work.
- Current objective progress remains **65.0% (26/40)**. Real device/account acceptance remains open.
- See [docs/EXECUTION-REFERENCE.md](EXECUTION-REFERENCE.md) and [docs/acceptance/real-world-acceptance-2026-12-31.md](acceptance/real-world-acceptance-2026-12-31.md) for consolidated requirements and the acceptance evidence ledger.
