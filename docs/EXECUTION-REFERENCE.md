# Zmili consolidated execution reference

**As of:** 2026-12-31 20:20 UTC  
**Repository:** https://github.com/ira7al/Zmili  
**Production:** https://zmili.irahal.online  
**Primary Worker:** smart-agent  
**D1:** smart-db (`d030bc3a-8113-45eb-92b6-20c3dd519f49`)

This document consolidates the current repository source of truth, verified deployments, previous roadmap constraints, outstanding owner acceptance and the staged activity-worker design. It supersedes stale progress estimates in older checkpoints but does not close any acceptance item without evidence.

## 1. Source of truth and runtime

- The production application is the root Worker module graph rooted at worker.js. Legacy zip/lite builds are not production source.
- smart-agent serves the existing web/PWA workspace, public cinematic site, OAuth, Command Center, agent APIs, repository UI, memory, approvals, Mission Control, integrations and operations endpoints.
- D1 smart-db is SQLite. Tenant isolation is enforced in application queries and tests; it is not native PostgreSQL-style RLS.
- Existing production bindings include D1, Workers AI, Browser Rendering, the zmili-release-audit Workflow and GitHub/Telegram/token secrets.
- Existing five-minute cron runs operations health/discovery work. It is not a substitute for the separate hourly repository activity sync.
- The native Expo project is in mobile/. It currently provides GitHub PKCE sign-in, secure token storage, session restore/revoke and a small dashboard; it is not yet full feature parity with the web workspace.
- The public landing uses a pinned Three.js renderer and the existing Worker HTML architecture. A separate Next.js + React Three Fiber + GSAP application extraction is not yet implemented.

## 2. D1 data inventory

Existing application tables recorded by the project: sessions, tokens, memories, lessons, missions, mission_tasks, agent_runs, agent_steps, approvals, agent_approvals, audit_events, events, ops_cycles, ops_discovery_cycles, repair_proposals, sandbox_runs, team_artifacts, team_runs, tg_history and tool_grants.

Mobile authentication adds lazy, idempotent tables: mobile_auth_flows, mobile_auth_codes and mobile_sessions. They are created when the mobile OAuth routes first need them. The mobile session token is hashed at rest and revocable.

Repository activity adds repo_activity and repo_digest only after the private activity Worker is deployed and its scheduled sync runs. repo_activity uses UNIQUE(kind,ref); repo_digest is unique by hourly window_end.

## 3. Verified delivery state

| Change | Evidence | Status |
|---|---|---|
| PR #181 — secure Expo PKCE OAuth and mobile app | Merged commit 2bc2e9f6f063c47d62093a137b67c7f73b73afc2; all four CI workflows passed; Cloudflare build 3559c7e0-2d48-47aa-a270-156df178da82 succeeded from that exact commit; Worker 189 at 100% | Deployed |
| Production OAuth bindings | Worker version 189 metadata lists GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET as secret_text; invalid mobile start input returns 400 rather than 503; /login/github redirects to GitHub; callback with missing code returns a controlled redirect, not 503 | Route/configuration verified; real owner login still pending |
| PR #182 — private GitHub activity RPC bridge | Merged commit 5834492d19453fd7b9a9137baa3a04af5720cdeb; Worker Validation, Agent Core, AI Router and Mobile Validation passed; Cloudflare build 48962909-a55a-43a5-90df-30ab8d03f0cd succeeded from exact commit; Worker 190 at 100% | Deployed |
| PR #183 — private hourly activity Worker | Adds D1/Workers AI, hourly cron, activity API/UI and source-attested deploy step | Merged; separate Worker not yet deployed |

Production OAuth authorize requests use callback URL https://zmili.irahal.online/callback/github. The GitHub OAuth App's settings page itself is not readable through the available connected tools, so its saved callback field is not independently inspected. The callback route is reachable and no longer returns the disabled-configuration 503 in the live incomplete-callback test; this is not a successful real OAuth session.

## 4. Activity Worker architecture

- zmili-activity is a separate Worker with workers.dev and preview URLs disabled.
- It binds the existing smart-db database as DB, Workers AI as AI, and a private service binding to smart-agent's ActivityBridge RPC entrypoint.
- ActivityBridge uses repository-scoped, read-only GitHub App tokens to retrieve branches, commits and pull requests. It requests Issues: read separately. If that permission is not already granted, issue collection reports permission_required without widening App permissions or dropping other collections.
- The hourly cron normalizes bounded GitHub data, upserts by UNIQUE(kind,ref), and writes an Egyptian-Arabic digest using the existing Workers AI model.
- The public /activity and /activity/api paths must be delegated by smart-agent only after authentication and repository-owner authorization. The existing smart-agent custom domain remains the outer router; avoid overlapping custom-domain DNS/Worker routes.
- PR #183 adds a protected source-attested deployment step. It must be run through the production environment before the follow-up public route delegation is merged/deployed.

## 5. Security and change boundaries

- Never expose or log OAuth secrets, GitHub App private keys, bearer tokens, cookies or provider tokens.
- Preserve current GitHub App scopes. Issues: read is a separate minimal permission and must be explicitly approved/configured by the owner if not already present.
- No direct Cloudflare API upload as a substitute for the protected source-attested deployment workflow.
- No DNS, OAuth app settings, credential rotation, GitHub App permission expansion, destructive D1 migration, data deletion, force-push, branch/repository deletion or production signing-key changes without explicit approval.
- No external AI data sharing changes. Existing live AI policy is not modified by the activity worker; repository digest generation uses the Cloudflare Workers AI binding.
- All repository writes, PR merges and production deployments remain gated by the existing owner/approval boundaries.
- Activity Worker internal calls use Cloudflare WorkerEntrypoint RPC; do not trust CF-Worker headers as authentication.

## 6. Acceptance and test policy

Synthetic CI and direct connector calls are not owner-run production acceptance. Required evidence remains:

1. Real GitHub sign-in on the production domain; reload persistence, logout and old-session rejection.
2. Real repository list, harmless branch/file change and PR through Zmili's own UI; verify intended repository and token scope.
3. Memory create/list/delete and two independently authenticated accounts proving cross-tenant isolation.
4. Approval create/approve/reject, unauthorized cross-user rejection and cancellation/resume behavior.
5. Actual private Telegram message and bot reply, including replay/deduplication.
6. Android Chrome PWA install, standalone launch, offline fallback and update behavior.
7. Production APK signed with the original key and verified update compatibility. The current debug artifact is not a production release.
8. On-device Expo sign-in, SecureStore persistence, restore, API access and revoke on Android; no device-level acceptance is claimed yet.
9. Activity Worker production build/version/bindings/100% traffic, hourly cron execution, D1 records, Workers AI digest and owner-only /activity route.
10. Accessibility, performance, low-memory WebGL/reduced-motion, rollback and backup/restore evidence.

## 7. Remaining blockers and dependencies

- GitHub App Issues: read may need to be granted by the owner. It is not added automatically.
- GitLab target project is not confirmed; the currently visible GitLab project is unrelated. Do not push Zmili to it.
- Gmail is not connected through the available connector; Namecheap currently exposes domain availability lookup only. Do not claim full integrations.
- APK production signing still requires the original signing key and matching certificate; never generate a replacement key.
- Full multi-agent coordinator/specialist execution, durable pause/resume workflows and broad connector execution are not complete merely because role labels or planning UI exist.
- The protected production workflow requires owner dispatch/approval. No workflow-dispatch action is available in this connected session.

## 8. Objective progress

**Current baseline: 65.0% (26/40)**, inherited from Issue #37 and Issue #26's evidence ledger. PR #181 and #182 add real merged code, passing CI and source-matched production deployments, but do not close the owner-run/device acceptance units. PR #183 is open and contributes zero to the score. Keep 65.0% until qualifying acceptance evidence is attached; do not count plans, documentation, synthetic tests alone, unmerged PRs or unverified deployments.

## 9. Next execution order

1. Owner generates a valid RSA private key for the existing Zmili GitHub App and securely updates only the Cloudflare Worker secret GITHUB_APP_PRIVATE_KEY; do not share the PEM in chat or commit it.
2. Verify the next five-minute repository-discovery cycle is healthy; request the minimal GitHub App Issues: read permission separately if issue collection is required.
3. Owner runs the protected Deploy Zmili production workflow; verify the exact commit, zmili-activity version, D1/AI/ActivityBridge bindings and 100% traffic.
4. Only after the activity Worker exists and the GitHub App token probe succeeds, merge a separate smart-agent route-delegation PR for authenticated /activity and /activity/api. Verify no public bypass.
5. Verify the hourly cron, D1 unique upsert behavior, Workers AI Arabic digest and issues permission status in production.
6. Continue Issue #26's owner-run acceptance checklist and attach evidence; do not increase the objective percentage before acceptance.
7. Continue P0/P1 fixes, then P2 connectors, P3 durable orchestration, P4 localization, P5 studio, P6 observability and P7 release readiness.

## 10. Primary references

- README: https://github.com/ira7al/Zmili/blob/main/README.md
- Roadmap issue #37: https://github.com/ira7al/Zmili/issues/37
- Production acceptance issue #26: https://github.com/ira7al/Zmili/issues/26
- Source of truth: https://github.com/ira7al/Zmili/blob/main/docs/SOURCE-OF-TRUTH.md
- Activity worker: https://github.com/ira7al/Zmili/blob/main/docs/ACTIVITY-WORKER.md
- Protected deployment workflow: https://github.com/ira7al/Zmili/actions/workflows/deploy-production.yml
- Native mobile auth: https://github.com/ira7al/Zmili/blob/main/docs/MOBILE-AUTH.md

## Current production blocker verified from D1 — 2026-12-31 20:20 UTC

- The latest eight ops_discovery_cycles rows are all degraded, each with documents_scanned=0, candidates_found=0, tasks_imported=0 and error github_app_private_key_invalid.
- The Worker has a GITHUB_APP_PRIVATE_KEY secret binding, but the current secret value cannot be imported as a valid RSA PEM/DER key. This blocks repository discovery and will also block the new ActivityBridge from minting GitHub App installation tokens.
- Owner action required: generate/download a valid RSA private key in GitHub Developer Settings for the existing Zmili GitHub App, then update only the Cloudflare Worker secret GITHUB_APP_PRIVATE_KEY through the secure dashboard. Never paste the PEM into ChatGPT, GitHub, Notion or logs. No secret value was read or changed by this audit.
- The GitHub OAuth client ID/secret bindings are separate and are present; production /login/github redirects to GitHub, and the mobile start route rejects invalid PKCE input with HTTP 400 rather than returning configuration HTTP 503.


## Latest merged activity-worker checkpoint — 2026-12-31 20:24 UTC

- PR #183 is merged as `3f1388a18e4e92a7eb909bb34dcff9d450f55b9b`; its Worker Validation and Agent Core checks passed.
- Cloudflare Build `4a878a39-6592-4125-a68c-a141cf31de2f` succeeded from that exact main commit and deployed the existing smart-agent Worker version 191 to 100% traffic. The activity Worker is a separate script and is not yet deployed.
- The protected deployment workflow now includes the activity Worker deployment and verification step. It requires owner dispatch and production-environment approval.
- The activity sync remains blocked by the invalid existing GitHub App private key. Latest eight D1 discovery cycles are degraded with github_app_private_key_invalid. Fix that credential before enabling the hourly sync; no secret was read or changed.


## Operational update — 2027-01-01 15:58 UTC

- Latest inspected main: `3907d43290300a56d93428aec210fbc07a0a6249`. Staging source-attested deployment succeeded at `8ea5e0b0432ce413e45c2e6be50c915fe7b4076c`; staging observability remains disabled.
- Cloudflare now confirms `zmili-activity` exists at 100% traffic with hourly Cron, D1, Workers AI and the private ActivityBridge binding. Earlier notes saying it was absent are historical.
- Production `smart-agent` still has no outgoing `ACTIVITY` binding; PR #186 is not merged, so the public activity route is not live.
- PR #186 head `e3f7e00ec7b331765f956d62cebb8015ebf768aa` is mergeable and all five checks pass.
- Latest six D1 discovery cycles (15:30–15:55 UTC) are degraded: 0 documents, 0 candidates, 0 tasks. The current GitHub App installation-token error is HTTP 422, `The permissions requested are not granted to this installation.` This supersedes the prior invalid-key diagnosis.
- D1 currently has 301 `repo_activity` rows and 11 `repo_digest` rows; these counts alone do not prove fresh successful sync.
- Owner action: grant/approve only GitHub App `Issues: Read` on the existing installation. Do not widen scopes or share secrets.
- Next: verify a healthy discovery cycle; refresh/review PR #186; merge only after the permission gate and required review; deploy via protected source-attested workflow; verify exact commit/run markers, binding, 100% traffic and all protected route cases.
- Objective progress remains 65.0% (26/40). No increase without owner-run acceptance evidence. No secrets, scopes, DNS, production bindings, data, AI policy or signing keys changed in this checkpoint.


## Route reconstruction follow-up — 2027-01-01 16:02 UTC
- The earlier PR #186 branch diverged from current main (16 commits behind) and was not merged.
- A clean current-main replacement is draft PR #203: https://github.com/ira7al/Zmili/pull/203. It re-applies the authenticated activity route/service binding and tests on main `3907d43290300a56d93428aec210fbc07a0a6249`.
- CI for PR #203 was queued/in progress at this checkpoint. Do not claim it passed until the actual check runs complete.
- Permission gate remains GitHub App installation-token HTTP 422; owner must approve minimal `Issues: Read`. Keep draft until that gate and current review/CI are clear.


## Activity sync read-only verification — 2027-01-01 16:00 UTC
- D1 contains 322 `repo_activity` rows and 12 `repo_digest` rows.
- Latest digest window ended at 16:00:19 UTC, summarizes 23 changed items, records `issues_status=permission_required`, and used Workers AI model `@cf/meta/llama-3.3-70b-instruct-fp8-fast`. This confirms the scheduled activity collection and Arabic digest path are operating for available repository collections.
- This is distinct from the five-minute operations task-discovery cycle, which remains degraded at 16:00:49 UTC with zero documents scanned due to GitHub App installation-token HTTP 422. Issues collection remains permission-gated.


## Permission-resilient discovery proposal — 2027-01-01 16:06 UTC
- Draft PR #204: https://github.com/ira7al/Zmili/pull/204 identifies that combined `Contents: Read` + `Issues: Read` token requests caused the entire scheduled discovery cycle to stop before reading README files.
- The proposed fix separates Contents-only document scanning from the Issues-only request. Missing Issues permission will preserve README/TODO proposals and mark the cycle partial/degraded with `issues_permission_required`.
- The same fallback is proposed for the owner-only `/ops/tasks` API. CI is pending; do not treat the change as live until review, merge and protected deployment.


## CI completion update — 2027-01-01 16:09 UTC
- PR #204 head `3f45ef91ac6e95529d1464084ce0f30844a42376`: all five checks passed (Workers Builds, Worker Validation, Agent Core, AI Router/test and Mobile). It remains draft and unmerged.
- PR #203 head `29356ce98ae28cc939ae240408da7af3bd997b1d`: all five checks passed, including authenticated activity route tests. It remains draft and unmerged.
- PR #202 contains the documentation refresh and is open; no PR has been merged or production deployment initiated during this continuation.


## Post-merge production release checkpoint — 2027-01-01 16:16 UTC
- PR #202, #204 and #203 are merged into `main`; current source commit: `3fe3b8f47c0ce367e02c528867b49d8d6d6fa659`.
- PR #203 provides the authenticated owner-only `/activity` route and `ACTIVITY -> zmili-activity` service binding in source.
- PR #204 separates Contents-only document scanning from Issues-only collection. Missing Issues permission no longer blocks README/TODO proposals; the cycle remains explicitly partial/degraded.
- All five CI checks passed on both PR heads. Post-merge main CI/Pages publication are running.
- Cloudflare read-only diagram still shows the previous `smart-agent` deployment with no outgoing `ACTIVITY` binding. The route is not yet live in production.
- Production deploy is manual and source-attested: run `Deploy Zmili production (source-attested)` from `main`, set `confirm_production=deploy`, and satisfy the `production` environment approval/credentials. Never substitute direct Cloudflare upload.
- Only claim completion after the workflow verifies both Worker source/run markers, `ACTIVITY` binding, smoke tests and 100% traffic.


## Latest production verification — 2027-01-01 16:19 UTC
- Current main before the smoke-test follow-up: `847e225754fff1fe5d832dc809d3aeb4c1163382`; PR #202/#204/#203/#205 are merged.
- Main runtime CI and Pages deployment passed. Cloudflare reports `smart-agent` version 239 (`96af95a9-3127-43bc-86e8-f5d7ed7cb850`) at 100% traffic, with `ACTIVITY -> zmili-activity` configured.
- Read-only deployed-bundle inspection confirms the owner-only `/activity` handler and permission-resilient discovery logic are present.
- Provenance markers remain stale: `ZMILI_BUILD_COMMIT=57e5d7f516c5043d33f15e3655d6415a7ddd0f6f`, `ZMILI_BUILD_RUN_ID=53084503959`. The old source-attested run failed its binding assertion before the current binding appeared. Do not call the current deployment source-attested.
- PR #206 adds explicit production smoke checks for anonymous `GET /activity` (302) and non-GET `POST /activity` (405).
- Final required step: run `Deploy Zmili production (source-attested)` from latest `main`, select `confirm_production=deploy`, approve the protected `production` environment, then verify new source/run markers and 100% traffic.


## Production route verification — 2027-01-01 16:19 UTC
The production `smart-agent` version 239 now has the `ACTIVITY` service binding and its deployed bundle contains the owner-only `/activity` handler. Traffic is 100%. The source/run markers are stale (old SHA `57e5d7f...`, run `53084503959`), so this is not yet a source-attested release. PR #206 adds anonymous GET (302) and non-GET (405) smoke checks; a fresh protected deployment from current main is still required to attest the current source.


## Live audit update — 2027-01-01 17:25 UTC

This section supersedes older deployment and capability claims above where they conflict. It records a read-only live audit plus changes merged after the 2026-12-31 checkpoint.

### Source and CI
- GitHub `ira7al/Zmili` remains the only confirmed source of truth. Main is `4c7d4286f29b8fe34e9025912aeef291b33313ae`; repository remains public per owner instruction until 2027-01-08.
- GitLab group `fixPlan` is visible to the connected account but has no visible projects; the account's membership project list is empty. No GitLab remote can be safely selected.
- PR #208 enables persisted logs/traces and query redaction in the activity Worker config.
- PR #210 makes Pages artifact names unique per workflow attempt; the latest Pages deployment passed.
- PR #209 adds authenticated per-user web conversation history with same-origin writes and a 30-message bound.
- All five main checks passed for the current main commit: Agent Core, Worker Validation, AI Router, Mobile Validation and Pages. This is CI evidence, not real-device acceptance.

### Production provenance and configuration
- Production `smart-agent` is version 247 and `zmili-activity` is version 7, both at 100% traffic. Their embedded source markers still point to `b8676a7a09386a5c39b5f9c66f4ce3cadc09fb8a` / workflow run `53167294384`, not current main. Current main changes are therefore not yet production-live.
- `smart-agent` observability is enabled. `zmili-activity` observability/traces remain disabled in production until the protected source-attested deployment applies PR #208.
- Production AI configuration is `AI_ROUTER_MODE=live` and `AI_DATA_POLICY=allow_external`. User task/chat content may be sent to configured external providers; this setting was not changed.
- Production secrets are present as secret bindings, but values were not read or changed.

### GitHub App and discovery
- The private key/installation-token path for repository Contents: Read is working: scheduled discovery scans four repository documents and finds three candidates.
- The separate `issues: read` installation token still fails with `issues_permission_required`. The application code already requests Issues: Read separately. The GitHub App Developer Settings permission and installation approval remain an owner action; no permission was changed through the connector.
- Current latest discovery cycles are degraded and import zero tasks until the App permission is granted.

### D1 inventory and integrity
- Sampled production counts: sessions 24; memories 1; agent_runs 14; agent_approvals 0; team_runs 0; team_artifacts 0; ops_tasks 3; ops_discovery_cycles 280; repo_activity 336; repo_digest 13.
- `PRAGMA foreign_keys` is enabled, but inspected runtime table definitions contain no actual FOREIGN KEY clauses. Read-only orphan checks for mission_tasks, agent_steps, agent_approvals, team_artifacts and ops_task_events found zero orphan rows.
- `PRAGMA foreign_key_check` returned no violations. `PRAGMA integrity_check` was denied by D1 with SQLITE_AUTH; a full integrity check is not claimed.
- A D1 Time Travel bookmark was read. No independent export/restore was completed. An existing account R2 bucket is shared (`irahal-backups`); it was not repurposed for ZMILI. Do not rebuild tables or add foreign keys until a dedicated private backup destination and restore drill are verified.

### Current capability boundaries
- Existing user notes and Telegram history are D1-backed and user/chat scoped. PR #209's web conversation table is created lazily on first authenticated use after the protected production deployment; it is merged but not yet live.
- The team orchestrator performs a coordinator plan, parallel text-only specialist model calls (researcher/analyst/planner/reviewer), and final synthesis. It does not execute tools or external side effects and is not a durable Cloudflare Workflows DAG.
- The generic agent runtime has run/step/audit/approval records and a small tool registry (memory search/save). The connector catalog contains handoff-only entries for several external services; these are not direct MCP integrations inside ZMILI.
- Telegram webhook authentication/replay behavior is covered by synthetic tests; a real private-message reply is not verified.
- PWA offline/cache isolation is covered by synthetic CI; real Android install/offline acceptance remains open.
- The original signing keystore and APK update compatibility have not been verified. Never replace the original signing key.
- Real owner OAuth, two-account isolation, Telegram delivery, PWA install/offline and APK signing/update acceptance remain open.

### Protected release step
Run the source-attested workflow from `main` with the explicit `deploy` input and approve the protected `production` environment:
https://github.com/ira7al/Zmili/actions/workflows/deploy-production.yml

Do not bypass this gate with a direct Cloudflare deployment. After it completes, verify both Worker commit markers, 100% traffic, route smoke tests and the lazy conversation table creation.


## Verified continuation checkpoint — 2027-01-01 20:48 UTC

This section supersedes older production deployment and activity-worker status statements above where they conflict.

- Main source commit: `5ce051bbf5e84c05df5535015f6590ba79442f68` (PR #229; nested protected-path validation hardening).
- PR #229 merged successfully. Worker Validation run #53197001513, Agent Core run #53197001444 and Pages run #53197001495 completed successfully.
- Protected production deployment run #53197168612 (run 14) completed successfully for that exact main SHA. The workflow verified the retained private backup, applied reviewed additive D1 migrations, checked schema preflight and complete Worker bundles, deployed both Workers, verified source/version markers and 100% traffic, and passed public/protected route smoke tests.
- Live Cloudflare API architecture reads confirm `smart-agent` deployment version `c1b51059-f9dd-4c51-a8bb-44787b5181f0` at 100%, and `zmili-activity` version `e535d0d7-7827-4fad-9a61-d00e01aca94c` at 100%. The private ActivityBridge service binding is present in both directions; the activity Worker has its hourly `0 * * * *` schedule. These are configuration/deployment checks, not proof that every scheduled run succeeded.
- Read-only production D1 check: latest five-minute discovery cycles are healthy and scanning four documents/finding five candidates; latest inspected cycle imported zero tasks. Earlier cycles in the same sample reported `issues_permission_required`. The latest three hourly activity digests contain 16, 11 and 12 items respectively, while all three still report `issues_status=permission_required`. The repository activity table contains 374 records. Do not claim Issues collection is enabled; do not expand GitHub App permissions automatically.
- Read-only aggregate checks found one memory record, no approval rows, and 26 unexpired sessions. Counts do not prove owner login persistence, CRUD correctness, approval lifecycle, or two-account isolation; no personal record contents or session identifiers were read.
- Public production home and PWA manifest returned HTTP 200 in the current scrape. Unauthenticated requests to `/mission-control` and `/command-center` redirect through GitHub OAuth; `/login/github` reaches GitHub sign-in. This verifies the auth gate/route only, not a completed real-user login. Scrape responses may be cached.
- Production acceptance remains open for real owner OAuth reload/logout, Zmili repository UI branch/file/PR operations, two-account memory and approval isolation, Telegram live reply/replay, Android Chrome PWA install/offline/update, production APK signing/update with the original key, and device-level Expo sign-in/restore/revoke.
- Objective score remains 65.0% (26/40); do not increase it on the basis of deployment, synthetic CI or aggregate database counts alone.
