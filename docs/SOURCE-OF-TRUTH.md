# Zmili source of truth

**Reviewed:** 2026-12-31 14:30 UTC  
**Canonical repository:** `ira7al/Zmili`  
**Latest GitHub main commit:** `02e4750462b34d1a631651aa0f3ea99ec5c04d3d`  
**Latest completed source-attested production build:** `02e4750462b34d1a631651aa0f3ea99ec5c04d3d` (Workers Build `bd713d57-1f8b-4d31-a0cf-b294ba4bebbc`, success)  
**Production Worker:** version 144 (`198c640b-78ac-4591-bced-4e9ac273651c`), 100% traffic under deployment `aef4da37-20c5-48c1-8d4d-3bcbde3672e6`  
**Worker source parity:** verified by the successful Git-linked Workers Build for exact current `main` commit; deploy command is pinned to Wrangler `4.177.0`.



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

## Latest source parity and security checkpoint — 2026-12-31

- PR #109 merged as `db32dcafb5b2c90c7b0139520736bba03933956d`.
- Post-merge Agent Core, AI Router and Worker Validation runs all passed on that exact main SHA.
- Cloudflare version 112 (`c03b3475-eb3c-4e54-9738-c1756e6c16f2`) is routed to 100% traffic by deployment `574777ad-6f07-46fa-be62-0b1e7d0ed5ca`.
- The live Worker script source map was fetched from the deployed Worker and all ten `sourcesContent` entries were compared exactly with GitHub main: `ai-router.js`, `agent-core.js`, `agent-runtime.js`, `connectors.js`, `permissions.js`, `upgrade.js`, `pwa.js`, `repo-access.js`, `security.js`, and `worker.js`. All ten matched byte-for-byte. This verifies Worker JavaScript module parity even though Cloudflare metadata does not embed the Git SHA. Static asset files were not independently compared.
- PR #109 closes an unauthenticated side-effect path: `/telegram/setup` now requires POST, exact same-origin, an authenticated GitHub session, and the configured repository owner. The integrations page exposes an owner-only setup button when the Telegram bot secret is configured.
- Post-deploy GET smoke check for `/telegram/setup` returned HTTP 405 (expected); production homepage returned HTTP 200.
- Remaining acceptance: owner must sign in on Android, perform real GitHub repository operations, test two real accounts for memory/approval isolation, and complete a real Telegram delivery test. PWA installation and APK signing/update acceptance remain owner-device tasks.
- Search Console property `sc-domain:irahal.online` currently lists only `https://studio.irahal.online/store/sitemap.xml`; Zmili home and `/about` return "URL is unknown to Google". Zmili's live sitemap and robots.txt return HTTP 200, but the HYPD connector has no sitemap-submit action. Submit `https://zmili.irahal.online/sitemap.xml` manually in Search Console.
- Production Worker bindings still include `AI_DATA_POLICY=allow_external` and `AI_ROUTER_MODE=live`. This was previously authorized by the owner; review data-sharing scope before changing it.



## Repository and production checkpoint — 2026-12-31 10:26 UTC

- Current GitHub `main` HEAD observed later in the day: `2eea773458187869d8ab059c697f0acf834b03b7` (`Complete per-user tool grant lifecycle`). AI Router run #159, Agent Core run #223, and Worker Validation run #228 all passed on this exact commit.
- PR #100 merged as `d3dead98207528889250898b3e5f2b7d4e87a409`; Agent Core run #192 and Worker Validation run #196 passed on its head `6dcf42a9a2181198cb4d8a995118b04c6e519238`.
- Cloudflare later reported `smart-agent` version 118 (`b87fbca4-2a48-4e11-b114-f4039752053f`) at 100% traffic under deployment `a6371be8-db38-4e88-909c-3fceff22c57b`. Its metadata does not expose a Git SHA. The earlier byte-for-byte source parity result for version 112 does not prove version 118 matches current main.
- Treat the 10-module byte-for-byte parity check above as evidence for the specific version 112 observation only. Do not extrapolate it to later Worker versions without fetching and comparing their source maps.
- Authenticated production acceptance remains open in issue #26. No claim is made that all OAuth, repository-write, memory, approval, Telegram, PWA, or APK flows have passed.


## Verified production checkpoint — 2026-12-31 11:18 UTC

- Current GitHub `main` HEAD: `f10be9734d3b50cbd63f5339429dd62cd115d919` (Command Center dashboard expansion).
- PR #116 merged the Command Center / Trust & Security design specification.
- PR #118 merged the authenticated, read-only Command Center and owner-scoped audit reader.
- PR #119 merged Mission Control: atomic per-user mission/task creation, owner-scoped task updates, deduplicated repair proposals, usage ledger and a declarative no-side-effect sandbox.
- PR #121 merged additional hardening: D1 batch transaction for mission plus tasks, explicit 404 responses for missing/out-of-scope task updates and repair decisions, and authenticated route / same-origin tests.
- PR #123 merged the full Command Center view set: local-only workflow drafts, personal-memory graph, proposed specialist roles, development-studio handoffs, Trust & Security controls, and recent owner-scoped audit events.
- PRs #115, #117, #120 and #122 were closed as superseded after their useful changes were ported into the merged PRs above.
- Worker Validation passed on the latest main commit. Cloudflare Workers Build `110775cb-cdd9-4dd9-87c9-dbf39309549d` completed successfully with trigger commit `f10be9734d3b50cbd63f5339429dd62cd115d919`.
- Production `smart-agent` is on Worker version **123**, 100% traffic, deployment `576a21cb-22a8-4ac9-9385-07194d98a6a1`. Cloudflare version metadata itself does not contain the Git SHA; the Workers Build trigger record is the source-provenance evidence.
- Live anonymous requests to `/command-center` and `/mission-control` redirect to GitHub OAuth. This verifies route presence and the authentication gate, not an authenticated owner workflow.
- Command Center workflow drafts remain browser-local and are not executable. Specialist roles are proposals, not running multi-agent workers. The memory graph reads the current user's personal memory only; workspace shared memory is not implemented.
- Mission Control repair proposals require explicit approval and do not automatically edit code or deploy. Sandbox is dry-run only. USD cost remains unknown unless explicit token rates are configured.
- Issue #26 remains open for owner-run OAuth, repository write/PR, memory and approval lifecycle, two-account isolation, Telegram, PWA and APK acceptance. Do not mark those complete based on anonymous redirects or unit tests alone.
- Objective progress remains **62.5% (25/40)** until the authenticated acceptance criteria and evidence are completed.


## Security release checkpoint — 2026-12-31 11:24 UTC

- Current runtime main commit: `9d08db6b17e883dc30242f0d0081cf80d3e66298`.
- PR #125 merged the audit/step-history redaction fix. New audit writes redact common bearer, GitHub, GitLab, OpenAI, Slack, AWS, Google, Telegram and JWT token formats, key-value secrets, URL tokens and PEM private keys. Raw final answers are no longer copied into audit/step details; historical audit and step records are sanitized when read.
- Agent Core checks passed (141 tests, zero failures); Worker Validation passed.
- Cloudflare Workers Build `83dbaa82-7025-4725-ba0c-38044f0e2dc6` succeeded for exact commit `9d08db6b17e883dc30242f0d0081cf80d3e66298`.
- Production `smart-agent` is version **125**, 100% traffic, deployment `5fd88f7f-4292-4a5f-9fc3-f50ced728643`.
- Live anonymous checks: `/command-center` and `/mission-control` redirect to GitHub OAuth; `/agent/audit` and `/mission/api` return HTTP 401.
- These checks establish authentication gates and route availability. They do not establish a completed authenticated owner workflow or two-account isolation acceptance.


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


## Authenticated splash and CI checkpoint — 2026-12-31 13:10 UTC

- Owner confirmed the production `/me` endpoint in the same browser returned GitHub identity `infoman2026` and `repo: true`. This establishes an authenticated session read and repository permission flag, not complete repository operations, logout, or persistence after reload.
- PR #136 merged the early `/me` bootstrap and safe malformed-history recovery. Its production Worker upload was confirmed at 100% traffic; later Wrangler deployment metadata also reports 100% traffic but no source SHA.
- PR #137 corrected the test's escaped-newline assumption. Worker Validation passed on main commit `2c63050ad5fd8a39a5237ac4cfdbb834e7e1b31e`.
- PR #138 added `tests/public-about-page.test.mjs` to Agent Core workflow path filters for both pushes and pull requests. On current main commit `5ab8cedf3b82ce7cc9e56e5610c4bcc8bd5a9f92`, Agent Core passed (run #52970330859) and Worker Validation passed (run #52970328593).
- The latest production deployment is `ac30fd8e-8530-443d-aca6-e176d1eac639`, Worker version `dd6dcb26-c5aa-4b01-8a76-8a3c52e61d96`, 100% traffic. Exact source parity remains unverified until Cloudflare Builds is connected to the confirmed repository and a commit-attested build is recorded.
- Keep objective progress at 62.5% (25/40) until the remaining authenticated acceptance gates, tenant-isolation evidence, and reproducible release provenance are closed.


## Execution checkpoint — 2026-12-31 14:25 UTC

- Owner confirmed the production start CTA now opens the Zmili application.
- Cloudflare Workers Builds configuration is present and connected to GitHub repository `ira7al/Zmili`, branch `main`, with automatic production builds enabled. The earlier note claiming that no build configuration existed was stale.
- Workers Build `2ff32a58-98dd-4e39-8e20-65f04b618cba` completed successfully and records exact source commit `d78a3600646cfb15c53ff8875e79b6fbc881c055`. The corresponding latest production deployment observed at this checkpoint routes 100% to Worker version 141 (`6afc13ad-300a-42ef-96a8-8699b42633fa`).
- Cloudflare production and preview deploy commands are now pinned to Wrangler `4.177.0`, matching the version used by Worker Validation.
- PR #140 aligned Agent Core workflow path filters for push and pull_request, expanded coverage to JavaScript, tests and migrations, and added concurrency cancellation. Agent Core and Worker Validation both passed on the PR before merge. It merged as `078d4864c24d5c73228aef6395e8a7045bd9b9a3`.
- Post-merge Agent Core and Worker Validation both passed on `078d486...`. Cloudflare Build `54e69de6-5a43-44a3-adc0-4c2e85be0c32` was queued for this main commit; do not claim the newer commit is deployed until that build succeeds and its resulting Worker deployment is confirmed.
- The owner-confirmed splash flow is closed. The remaining authenticated/device acceptance gates are: reload/session persistence and logout; live repository list/branch/file/PR operations; memory CRUD and two-account isolation; approval lifecycle; real Telegram delivery; Android PWA install/update/offline; and production APK signing/update. These cannot be truthfully closed using synthetic CI alone.
- Objective progress remains `62.5% (25/40)` until the above acceptance evidence is collected. Shared workspace memory and real coordinator/specialist multi-agent execution remain planned, not implemented.

## Latest implementation and deployment checkpoint — 2026-12-31 14:30 UTC

- PR #140 merged as `078d4864c24d5c73228aef6395e8a7045bd9b9a3`, aligning Agent Core test workflow path filters for pushes and pull requests. Agent Core and Worker Validation passed before merge.
- PR #141 merged as `32e30bd3327b9c79af184cdffbdd3b073d75e907`, refreshing the source/build provenance record.
- PR #142 merged as `02e4750462b34d1a631651aa0f3ea99ec5c04d3d`. It adds an authenticated `/repo/list` endpoint and a repository picker to the repository workspace. The endpoint uses the existing owner-only session gate and a GitHub App installation token scoped to repository ID `1517327502`; it filters results to `ira7al/Zmili`. This is intentionally not a listing of every repository in the user's GitHub account.
- PR #142 adds a synthetic end-to-end test for scoped repository listing and verifies non-owner denial. Worker Validation, Agent Core and AI Router checks passed on the PR head; the same three workflows passed on merged main commit `02e4750...`.
- Cloudflare Workers Build `bd713d57-1f8b-4d31-a0cf-b294ba4bebbc` completed successfully for exact main commit `02e4750462b34d1a631651aa0f3ea99ec5c04d3d`. Production `smart-agent` version 144 (`198c640b-78ac-4591-bced-4e9ac273651c`) is deployed at 100% traffic under deployment `aef4da37-20c5-48c1-8d4d-3bcbde3672e6`.
- Cloudflare production and preview deploy commands are pinned to Wrangler `4.177.0`, matching Worker Validation.
- The repository PR workflow remains approval-gated: file changes are staged on a new branch and the owner must approve before the app creates the GitHub PR. Synthetic CI verifies the listing and access boundary, not a real owner-driven PR acceptance.
- Owner confirmed the production splash CTA opens the application. Remaining owner/device acceptance: reload/session persistence and logout; live repository read/write/branch/PR; memory CRUD and two-account isolation; approval lifecycle; real Telegram delivery; Android PWA install/update/offline; and production APK signing/update. Do not count synthetic tests as completion of these real-world checks.
- Objective progress remains `62.5% (25/40)` until those acceptance gates are evidenced. Shared workspace memory and real coordinator/specialist multi-agent execution remain planned, not implemented.
