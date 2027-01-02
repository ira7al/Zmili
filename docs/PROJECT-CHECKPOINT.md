# Zmili Project Checkpoint — 2027-01-02

## Latest verified state

- Canonical source: `https://github.com/ira7al/Zmili`, default branch `main`.
- Latest main commit and Production deployment source: `911bd34376dc70d2a8322d1394b22cee3dd387c0` (docs-only release checkpoint on top of PR #262 landing authentication-copy correction).
- Merged implementation PRs: #252 web/PWA brand system, #253 guest-first CI smoke, #255 native Expo identity and theme/language, #256 root Three.js 0.180.0 performance/fallback.
- PR #252 Agent Core and Worker Validation passed. PR #253 Worker Validation passed. PR #255 Worker Validation and Mobile Validation passed (Expo dependency alignment, TypeScript, Expo Doctor, Android/iOS bundle exports). PR #256 Agent Core and Worker Validation passed.
- Main post-merge Worker Validation and Pages checks for the guest-first smoke correction passed.
- Latest source-attested staging run `53301762524` completed successfully from staging commit `4e62be687b7cdddad43054504033524e58011a0f` after PR #264. `smart-agent-staging` v21 (`656a07fe-120e-46ee-bd2d-1bf92232a3c4`) and `zmili-release-audit-staging` v20 (`56e949ea-d9e1-4277-96cd-0ed1f89fe769`) both carry the exact commit/run markers, use staging D1 `80a27d02-c786-45fb-a78f-20c2ba312d71`, enforce `AI_ROUTER_MODE=mock` and `AI_DATA_POLICY=deny`, and receive 100% staging traffic.
- Staging smoke checks passed: `/` and `/about` HTTP 200, `/command-center` HTTP 302 unauthenticated, and `/agent/runs` HTTP 401. The staging root now shows “افتح مساحة العمل” and no anonymous guest promise; `/about` exposes Alexandria and the shared stylesheet and the official visual sections. Detailed evidence: [staging acceptance record](acceptance/STAGING-ACCEPTANCE-2027-01-02.md).
- Official brand: `#171043` purple, `#ff7a8a` coral, `#6ff2c8` mint, `#a99bff` lilac, Alexandria, Arabic RTL and English LTR.
- Production deployment run `53300987601` completed successfully on commit `97266d55ea1f26af5018459dc54b017735956b5f`. `smart-agent` v275 (`39ee1ac5-e621-4610-921f-06a245203a53`) and `zmili-activity` v26 (`39a73735-ab05-49cf-83f8-6ac83405e2f0`) both carry exact commit/run markers and receive 100% traffic. The workflow completed fresh backup/restore verification, additive D1 migrations, 21-table/18-index schema preflight, bundle validation, both deployments and route smoke tests. Post-deploy read-only checks: `/`, `/about`, `/app`, `/design-system.css` and `/manifest.webmanifest` HTTP 200; `/agent/runs` returns 401 unauthenticated; `/command-center` redirects into GitHub OAuth. Root now exposes `data-engine=three.js r180` and Arabic RTL.
- Guest-entry UX caveat: root still advertises “ابدأ كضيف” and “جرّبه من غير حساب”, but `/app` displays GitHub sign-in and anonymous `/agent/runs` returns 401. No guest auth bypass/session was added. A properly isolated, rate-limited guest-session design and end-to-end tests are required before claiming anonymous chat works.
- Latest Production D1 backup: `zmili/production/smart-db/2027-01-02/d030bc3a-8113-45eb-92b6-20c3dd519f49-000002aa-00000010-00005154-ae9e6e1a7d7f8737e23de03a07dbca7b.sql` (662,374 bytes; R2 timestamp 2027-01-02 12:00:46 UTC). Its matching `.verified.json` was fetched read-only and reports `status=verified`, matching SQL MD5/R2 ETag, isolated restore with 21 tables, 18 indexes, 6 ops_tasks and 1,941 import queries. No production D1 mutation was made during the recheck.
- GitLab lookup through the connected account did not expose a populated ZMILI source repository; no VM/SSH session is available in this workspace. GitHub is the current source of truth.
- Keep repository visibility public until the owner's planned change window around 2027-01-08.

## Protected production release gate

The protected production workflow `.github/workflows/deploy-production.yml` was successfully run from `main` on 2027-01-02 with `confirm_production=deploy`, `confirm_backup_restore=verified`, and `apply_schema_migrations=apply`. Run `53300987601` is the accepted production release. Keep future releases behind the same protected gate; do not bypass it with direct Cloudflare deployment APIs.

## Remaining acceptance

- Implement and test an explicit isolated guest-session flow or change the landing-page copy to stop promising anonymous chat.
- Real authenticated owner login and session verification.
- Physical Android and desktop visual acceptance; low-memory/WebGL fallback and reduced-motion checks.
- Accessibility and performance profiling.
- Live provider/connector and Telegram end-to-end acceptance with explicit external-data permission.
- Original APK signing-certificate compatibility and upgrade acceptance.
- Production rollback rehearsal and post-deployment monitoring.
- Do not claim 100% until these gates have evidence.

---


## Current verified source state
- Canonical repository: https://github.com/ira7al/Zmili
- Latest merged main change: PR #163 (scheduled repository discovery), squash commit `61f889c11c33d30c338a21f7d824de5ede2c8971`.
- PR #162 remains merged earlier: owner-bound, hash-bound, expiring backlog approvals; it does not grant code execution or deployment.
- Design-system work was first authored in PR #164, but after PR #163 merged GitHub reported the PR #164 branch as non-mergeable because both branches modified `worker.js`. No force push or conflict-overwrite was used.
- Conflict-safe replacement branch: `feat/unified-design-system-after-cron`, created from the post-PR-163 main commit. This branch reapplies the design changes onto the latest source while preserving the scheduled discovery Cron.

## This branch implements
- Shared light/dark design tokens, responsive styling, logical RTL/LTR rules, focus-visible states, reduced motion and theme runtime in `design-system.js`.
- HTML-only decoration in `worker.js`; API and binary responses pass through unchanged.
- PWA palette alignment and offline caching of public shared design assets in `pwa.js`.
- Automated design-system and PWA assertions.
- README source/design checkpoint and route/asset inventory in `docs/DESIGN-SYSTEM.md`.

## Safety invariants
- No secrets, DNS, Cloudflare bindings, OAuth scopes, GitHub App permissions, AI external-data policy, D1 user data, Telegram configuration, or APK signing keys were changed.
- Cron repository discovery is read-only and proposal-only; it cannot edit files, create branches/PRs, merge, or deploy.
- No production deployment has been initiated by this checkpoint. Use only the official protected GitHub Actions deployment workflow after review/merge and verify the exact source SHA and Worker traffic.
- Do not report the full project as 100% until every real-device and external-integration acceptance gate has evidence.

## Next developer actions
1. Run the Worker Validation, Agent Core, and AI Router workflows on this branch head.
2. Review the diff, resolve any test failures, then open and merge a replacement PR only after all required checks pass.
3. Run the official source-attested production deployment workflow from `main`; verify the deployed build commit and traffic split.
4. Execute real-user acceptance: two separate accounts, Telegram real-message/replay, actual Android PWA install/offline/notifications, agent-provider collaboration, production APK upgrade signed with the original key, and safe rollback rehearsal.
5. Capture before/after screenshots and compare with the owner-provided design reference. The Pinterest short URL `https://pin.it/2ePK4Ou8H` remains unverified; obtain an accessible screenshot or video before claiming exact visual matching.

## Last known checkpoint
The repository discovery PR is merged and CI passed on its PR head. The unified design system is being reapplied on a conflict-safe branch based on the new main. The design branch is not yet merged or deployed. Continue from this branch and preserve the safety invariants above.


## Follow-up checkpoint — 2026-12-31 (after PR #166)

- PR #163 merged as `61f889c11c33d30c338a21f7d824de5ede2c8971`.
- PR #165 merged as `e1d9ad3563d98bf5d9ccc79fa1dee94e2dd10548`.
- PR #166 merged as `2cc97259144d1e8b36ccebecbe8b3da88b13f108`. It adds a separate owner-bound, 15-minute, SHA-256-bound approval for exact file contents, tests, risk, cost and rollback. After confirmation it creates a branch, commit and PR only; never merge/deploy. GitHub App write scopes are requested only from the existing installation; missing scope fails closed.
- All three PR #166 CI workflows passed on head `f1c875baf7dc01b7d5bb17fdfb266627e2db5072`: Worker Validation, Agent Core and AI Router.
- README contains the latest project checkpoint and developer handoff. The latest main also has subsequent documentation-only checkpoint commits.
- Cloudflare production remains Worker version 174 with 100% traffic, but source markers remain `7c120728e5419672aa2ddee57990e528131a7754` and `direct-cloudflare-api-20261231-1528`. The new main code is not source-attested in production.
- Official deployment dispatch is not available through the connected GitHub actions in this session. Owner must run the protected workflow manually using `main` and `confirm_production=deploy`; verify the workflow summary and deployed markers before calling it live.
- Outstanding real acceptance: two real accounts, real Telegram delivery/replay, live provider-backed multi-agent collaboration after explicit external-data opt-in, Android PWA/offline/notifications, production-signed APK upgrade with original key, visual screenshot comparison to an accessible approved reference, and rollback rehearsal.


## Follow-up checkpoint — after PR #167

- PR #167 merged as `d21914247511ef5a0815e0f58013a008a3b29f25`. The owner-only operations history API now returns both health-monitor cycles and scheduled repository-discovery cycles; Command Center shows repository documents scanned, candidates found, tasks imported, truncated-tree state and safe errors. Missing discovery-table reads fail soft.
- Worker Validation, Agent Core and AI Router all passed for PR #167 head `6bb3c4456b48821f909d3f22984d39416a45513c`.
- PR #164 was closed as superseded by merged PR #165; no force push was used.
- Latest merged feature commit on main: `d21914247511ef5a0815e0f58013a008a3b29f25`. README now has a fresh developer checkpoint after that merge.
- Production still requires the protected source-attested GitHub Actions workflow; no workflow-dispatch action is available in this session. Do not deploy directly through Cloudflare API.


## Follow-up checkpoint — 2026-12-31 after PR #169

- PR #168 merged as 74319bf81b7440ca5d83653abe10541c35d826bb: GitHub App PEM normalization, CRLF/escaped-newline handling, correct PKCS#1→PKCS#8 wrapping, and sanitized errors.
- PR #169 merged as 83f13abf93db885c021ab0f32fc27f6e8f00992d: support for base64-encoded PKCS#8 DER, PKCS#1 DER, and base64 PEM text.
- PR #168 passed Worker Validation, Agent Core, and AI Router. PR #169 passed Worker Validation and Agent Core; the PEM/DER parser tests passed locally.
- Cloudflare Workers Build 0dc28f5a-9543-4a8a-b1a5-3665d7589e6e completed successfully from exact GitHub main commit 83f13abf93db885c021ab0f32fc27f6e8f00992d. Worker smart-agent version 179 receives 100% traffic.
- Worker version environment still carries old ZMILI_BUILD_COMMIT / ZMILI_BUILD_RUN_ID markers. Cloudflare build metadata provides the exact source commit, but the protected release-marker verification gate remains open.
- Production D1 currently records 20 healthy operations-monitor cycles and 8 degraded repository-discovery cycles. All 8 discovery cycles scanned 0 documents and imported 0 candidates/tasks.
- The latest discovery error is github_app_private_key_invalid. Code now accepts PEM with standard/escaped newlines and base64 DER/PEM, but the existing secret cannot be imported as a valid unencrypted RSA PKCS#8/PKCS#1 key. The secret value was never read, logged, or changed. Owner must generate/download a valid RSA PEM private key from GitHub App Zmili settings and update Cloudflare Worker secret GITHUB_APP_PRIVATE_KEY; do not send it in chat or commit it.
- Production has AI_ROUTER_MODE=live and AI_DATA_POLICY=allow_external at the latest inspected Worker version. No change was made; do not send private task data externally without separate explicit consent.
- D1 currently has 0 team runs, 0 team artifacts, and 0 workflow drafts. Telegram has 2 historical failed runs and no successful live reply. Real two-account isolation, Telegram, Android PWA/offline, original-key APK upgrade, live multi-agent acceptance, and rollback rehearsal remain open.
- Memory page search is implemented and covered by automated tests for searchable note cards, Arabic search normalization, accessibility, and no private note content in the page HTML.
- Next: owner updates GITHUB_APP_PRIVATE_KEY securely; verify a healthy scheduled discovery cycle; then complete live acceptance and source-marker verification. Do not claim 100% before all gates have evidence.


## Consolidated execution reference — 2026-12-31

- Read [docs/EXECUTION-REFERENCE.md](docs/EXECUTION-REFERENCE.md) for the canonical architecture, D1 inventory, safety boundaries, acceptance gates and objective-progress rules.
- PR #181 merged as `2bc2e9f6f063c47d62093a137b67c7f73b73afc2`: Expo PKCE OAuth and revocable mobile sessions. All four CI workflows passed; Cloudflare Build `3559c7e0-2d48-47aa-a270-156df178da82` succeeded from that exact commit and Worker 189 received 100% traffic.
- PR #182 merged as `5834492d19453fd7b9a9137baa3a04af5720cdeb`: private read-only ActivityBridge RPC. All four CI workflows passed; Cloudflare Build `48962909-a55a-43a5-90df-30ab8d03f0cd` succeeded from that exact commit and Worker 190 received 100% traffic.
- PR #183 is open: private `zmili-activity` Worker with D1, Workers AI, hourly cron, unique activity upserts, Arabic digest and a protected source-attested deploy step. It is not merged or deployed; public `/activity` delegation is intentionally deferred to a follow-up PR.
- Live OAuth checks: `/login/github` redirects to GitHub; the request carries callback `https://zmili.irahal.online/callback/github`; invalid mobile PKCE input returns HTTP 400, and an incomplete callback returns a controlled redirect instead of the disabled OAuth 503. These do not prove a completed real-user login or saved callback setting inside GitHub Developer Settings.
- D1 inspection: the latest eight `ops_discovery_cycles` rows are degraded with `github_app_private_key_invalid`, scanning/importing zero records. The secret binding exists but its current value is not a valid importable RSA PEM/DER key. Owner must update `GITHUB_APP_PRIVATE_KEY` securely in Cloudflare; never paste the PEM in chat or Git.
- GitHub App Issues: read remains a separate permission requirement. No permission was expanded.
- Objective progress remains **65.0% (26/40)**. New merged code and CI do not close owner-run Android, account-isolation, Telegram, PWA, APK or activity-Worker acceptance.


## Latest delivery checkpoint — 2026-12-31 20:24 UTC

- PR #183 merged as `3f1388a18e4e92a7eb909bb34dcff9d450f55b9b`; Worker Validation and Agent Core passed.
- Cloudflare Build `4a878a39-6592-4125-a68c-a141cf31de2f` succeeded for that exact main commit. Existing Worker `smart-agent` version **191** receives 100% traffic. This does not mean the separate `zmili-activity` Worker is deployed.
- The protected production workflow now includes deploy-and-verify for `zmili-activity`. It has not been run; the new Worker and public /activity route remain inactive.
- The last eight D1 repository-discovery cycles are degraded with `github_app_private_key_invalid` and zero records scanned. Owner must securely update the existing Cloudflare Worker secret `GITHUB_APP_PRIVATE_KEY` with a valid RSA PEM/DER key from the existing GitHub App. Never paste the key in chat or Git.
- The OAuth client ID and secret bindings are present; live login start redirects to GitHub, and incomplete callback/invalid mobile PKCE checks no longer return the disabled OAuth 503. Real successful owner login/device acceptance remains open.
- GitHub App Issues: read is not automatically granted. The activity Worker reports permission_required unless that read-only permission already exists.
- Objective progress remains **65.0% (26/40)**; synthetic tests and merged code do not close real Android, tenant-isolation, Telegram, PWA, APK or activity-sync acceptance.


## Production recheck addendum — 2027-01-02

- Reconciled the issue #238 body against live sources. The older body statement that no current-day backup existed is superseded by the 12:00 UTC R2 backup and its verified restore attestation documented above.
- Current production remains safely on the previous source-attested Worker release; no direct Cloudflare deployment or production D1 write was performed.
- The connected GitHub integration supports GET-only reads for workflow resources and does not expose workflow-dispatch or environment-approval actions. The protected production workflow must be started through GitHub Actions UI by an authorized repository operator; do not bypass it.
- Root landing discrepancy is recorded explicitly: new root implementation is in main/staging, but production root still serves the prior HTML until the protected workflow deploys both Workers.


## Production deployment acceptance — 2027-01-02 13:02 UTC

- Protected GitHub Actions run [53300987601](https://github.com/ira7al/Zmili/actions/runs/53300987601) completed with `success` on main commit `97266d55ea1f26af5018459dc54b017735956b5f`.
- Cloudflare source attestation: `smart-agent` v275 / `39ee1ac5-e621-4610-921f-06a245203a53` and `zmili-activity` v26 / `39a73735-ab05-49cf-83f8-6ac83405e2f0`; both have exact commit/run markers and 100% traffic.
- Backup restore check, additive migrations, schema preflight, bundle validation, Worker deployments, marker/traffic verification and workflow smoke tests all passed.
- Production root, about, app, design-system stylesheet and PWA manifest return HTTP 200; `/agent/runs` is 401 when anonymous; command center routes to GitHub OAuth.
- Open UX follow-up: root CTA currently promises guest use, while workspace entry and protected agent APIs require GitHub authentication. No anonymous bypass was introduced; guest mode must be implemented with isolation/rate limits or the copy corrected.
- This is a successful production code deployment, not full product acceptance. Owner login, tenant isolation, Telegram, live provider AI, physical Android/PWA acceptance, signed APK and rollback rehearsal remain open.


## Landing authentication-copy correction — 2027-01-02

- PR #262 merged to main as `a875d301656f55dc00813a334af4051024877005`. It replaces the inaccurate anonymous guest claims with clear workspace-entry copy and adds a regression test. Worker Validation and Agent Core checks passed; Pages deployment succeeded.
- Equivalent correction merged to staging via PR #264. Staging run `53301762524` completed successfully; `smart-agent-staging` v21 and `zmili-release-audit-staging` v20 carry exact commit/run markers and receive 100% traffic. Staging remains isolated on D1 `80a27d02-c786-45fb-a78f-20c2ba312d71`, AI mock/deny.
- The corrected landing copy is **not yet live in Production**. The latest Production source-attested release is still run `53300987601` on commit `97266d55ea1f26af5018459dc54b017735956b5f`. Deploy the latest `main` using the protected production workflow; do not bypass its approval gate.


## Protected Production release — 2027-01-02 13:13 UTC

- Workflow [#53302207378](https://github.com/ira7al/Zmili/actions/runs/53302207378) completed successfully from `main` commit `911bd34376dc70d2a8322d1394b22cee3dd387c0`.
- Production `smart-agent` v276 (`749ebfc8-9b25-438e-b7b5-046c083f600a`) and `zmili-activity` v27 (`6726fe59-df79-4807-9fa5-e6f27c047330`) both carry exact source commit and run ID markers and receive 100% traffic.
- The workflow verified a fresh private R2 SQL backup and isolated restore attestation, applied reviewed additive D1 migrations 0005, 0007 and 0008, verified the complete required schema, validated both Worker bundles, deployed both Workers, verified provenance/traffic, and passed production route smoke tests.
- Read-only post-deploy smoke checks: `/` HTTP 200 with the corrected “افتح مساحة العمل” CTA and no anonymous guest claims; `/about` HTTP 200 with Alexandria; `/app` HTTP 200 and GitHub sign-in link; `/agent/runs` HTTP 401 when unauthenticated.
- This release incorporates PR #262 landing copy correction; PR #264 staging acceptance; PR #265 release checkpoint documentation.
- Remaining acceptance gates: real owner login, two-account tenant isolation, Telegram E2E, live provider AI only after explicit provider and data-processing consent, physical-device PWA acceptance, signed APK/upgrade acceptance, and Production rollback rehearsal. Do not claim these are complete until tested.
