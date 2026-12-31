# Zmili Project Checkpoint — 2026-12-31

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


## Production provenance and route gate — 2026-12-31

- Latest confirmed Worker: smart-agent version 193, Version ID 9587aa45-3373-46f5-9e72-99178498871e, 100% traffic.
- Cloudflare Git Build b9a630c7-5e29-4b62-bc80-2714d8069ad7 succeeded with build_trigger_metadata.commit_hash = a8633b9a5851f2a82bda1594ce1db2a0e266c9c1.
- Important: Worker193's embedded ZMILI_BUILD_COMMIT and ZMILI_BUILD_RUN_ID bindings are stale (7c120728e5419672aa2ddee57990e528131a7754 and direct-cloudflare-api-20261231-1528). The protected source-attested workflow has not refreshed these markers. Cloudflare Git Build metadata confirms the source commit, but the project's protected release-attestation gate remains open.
- The latest main commit d9fb1a04466a3e0325e022ba39028db56828a821 is a documentation checkpoint after the build above; it has not yet been confirmed in a newer Cloudflare build.
- PR #186 is open and all four CI workflows pass. It adds authenticated owner-only /activity and /activity/api delegation. It is intentionally not merged until the separate zmili-activity Worker is deployed and the GitHub App private key is repaired.
- Cloudflare confirms zmili-activity does not exist, repo_activity/repo_digest do not exist, and smart-agent has no ACTIVITY service binding.
