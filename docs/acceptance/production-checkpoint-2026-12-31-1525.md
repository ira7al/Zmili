# Production acceptance checkpoint — 2026-12-31 15:25 UTC

## Scope

GitLab remains deferred by owner direction. Active delivery path: GitHub Actions, GitHub, Cloudflare Workers, and D1.

## Source and CI

- Repository: `ira7al/Zmili`.
- Latest main commit at this checkpoint: `68b93b476d6ce5ca557447f5b78bdd6a126d4f7a`.
- PR #156 Worker Validation and Agent Core checks succeeded; the main-branch Worker Validation after the final docs update is still running.
- PRs #147, #148, #149, #150, #152, #153, #155, #156, #157, and #159 are merged. PR #152 adds Worker-level route E2E tests; PR #153 adds workflow-draft security checks to source-attested production smoke tests; PR #155 adds actionlint to validate all GitHub Actions workflows; PR #156 adds a fail-closed APK candidate workflow using only the original signing key, a reproducible D1 migration, and a direct owner runbook; PR #157 adds a bounded coordinator/specialist analysis workflow in Command Center; PR #159 adds production smoke checks for team-run authentication and origin policy.

## Production Worker

- Worker: `smart-agent`.
- Current version: **158**, 100% traffic.
- Version ID: `e9b71ca3-19eb-4dee-958e-d33f5c9b23cc`.
- Deployment ID: `8f35de1c-54c3-4c5c-a7b0-165b69a7e938`.
- Created: `2026-12-31T15:41:54Z`.
- Read-only inspection of the deployed bundle confirms the account-backed `/workflow-drafts` route, owner-scoped SQL, 20-draft retention, and premium CSS for Command Center, Mission Control, Connectors, and Permissions.
- Version 158 includes `ZMILI_BUILD_COMMIT=7c120728e5419672aa2ddee57990e528131a7754` and `ZMILI_BUILD_RUN_ID=direct-cloudflare-api-20261231-1528`, and is receiving 100% traffic.
- Comparing the marker commit with current main shows only workflow YAML, tests, docs, and the D1 migration changed afterward; no runtime source files changed. Thus the deployed runtime files match the current main runtime source.
- The run marker is a direct Cloudflare API label, not a GitHub Actions run ID. Formal source-attested deployment workflow verification is therefore still open; it must be run once the protected production environment is configured.
- D1 schema was initialized additively: `workflow_drafts` and `idx_workflow_drafts_owner_updated` now exist. No user rows were inserted, updated, or deleted. Live authenticated save/load/delete remains untested.

## Feature acceptance

| Area | Current evidence | Status |
|---|---|---|
| CI and regression tests | PR #150 validation and main Worker/Agent Core checks succeeded; workflow draft tests cover owner scoping, validation, update/delete denial, and retention | Automated tests passed |
| Premium UI | Updated CSS is present in deployed Worker bundle for Command Center, Mission Control, Connectors, and Permissions | Deployed; visual device review open |
| Workflow drafts | Account-scoped D1 API and cross-device UI are present in deployed bundle; D1 table/index initialized; module and Worker-route E2E tests passed; no authenticated real-user read/write performed | Code deployed; live acceptance open |
| Workflow execution | Not implemented; UI clearly states drafts do not run | Open |
| Worker source provenance | v158 has a main-ancestor commit marker and 100% traffic; no runtime source files changed after that commit, but the run marker is not a GitHub Actions run ID | Partial; formal workflow verification open |
| PWA/offline | Automated service-worker/cache tests pass | Android device acceptance open |
| GitHub login/session | Prior owner check confirmed identity/repository permission; reload/logout retest still open | Partial |
| GitHub in-app branch/file/PR | Connector functions exist; operation from inside Zmili UI not demonstrated | Open |
| Memory and approvals | Synthetic tenant-isolation and approval-payload tests pass | Two real accounts and complete lifecycle open |
| Telegram | Two historical failed runs remain in D1; no successful live Telegram reply recorded | Open |
| Multi-agent collaboration | PR #157 adds coordinator + 2–3 bounded text-only specialists, owner-scoped artifacts/history, daily cap, privacy gate, and Command Center UI; module and route tests passed; D1 tables/indexes initialized with zero rows | Merged to main; not deployed to production yet; live AI opt-in and real-account acceptance open |
| Android APK | PR #156 adds a main-only candidate workflow that verifies the original signing certificate fingerprint and fails closed; no build was run because the original keystore/fingerprint are not configured | Ready for owner credentials; device upgrade test open |
| Visual reference | Pinterest short link could not be inspected | Reference parity not assessed |

## Additional automated coverage merged after v158

- PR #152: Worker-route E2E tests prove unauthenticated requests return 401, cross-origin writes return 403 before D1 access, and authenticated list/create operations are owner-scoped.
- PR #153: source-attested production deployment smoke tests now include `/workflow-drafts` unauthorized and cross-origin mutation checks.
- PR #152 Worker Validation run succeeded: https://github.com/ira7al/Zmili/actions/runs/52991272128
- PR #153 Worker Validation run succeeded: https://github.com/ira7al/Zmili/actions/runs/52991363529
- PR #155 Worker Validation (including actionlint across all existing workflows) succeeded: https://github.com/ira7al/Zmili/actions/runs/52991900464
- PR #156 Worker Validation (including actionlint of the new production APK workflow) succeeded: https://github.com/ira7al/Zmili/actions/runs/52992378078
- PR #156 Agent Core checks succeeded: https://github.com/ira7al/Zmili/actions/runs/52992378071
- PR #157 Worker Validation (including team orchestration/tenant isolation tests) succeeded: https://github.com/ira7al/Zmili/actions/runs/52993819184
- PR #157 Agent Core checks succeeded: https://github.com/ira7al/Zmili/actions/runs/52993819201
- PR #159 Worker Validation (team production smoke test config) succeeded: https://github.com/ira7al/Zmili/actions/runs/52994118037

## Required production environment for source-attested release

The owner-facing exact steps and direct workflow/settings links are now in [OWNER-ACTIONS-TO-CLOSE-RELEASE.md](OWNER-ACTIONS-TO-CLOSE-RELEASE.md).

The GitHub `production` environment must have:
- `CLOUDFLARE_ACCOUNT_ID` variable.
- `CLOUDFLARE_API_TOKEN` secret with least-privilege Workers Scripts Write access.
- Required reviewers enabled.

The Worker workflow is manual and main-only. It dry-runs Wrangler, deploys with commit/run markers, verifies Cloudflare version metadata and 100% traffic, then smoke-tests public and protected routes. No credentials were created or changed in this checkpoint. The APK candidate workflow also requires the original signing keystore and expected certificate fingerprint, and only uploads an artifact; it does not publish to Play Store.

## Safety and next gates

- No DNS or account-role changes.
- No secrets or signing-key changes.
- No destructive D1 operation.
- No APK published as an upgrade.
- PR #144 remains separate and requires review.
- Do not increase the verified project completion percentage based only on merged code or synthetic tests.

Remaining real acceptance gates: source-attested deployment of current main (including PR #157) after environment setup; real authenticated workflow-draft and team-run acceptance; opt-in live AI privacy policy if desired; GitHub branch/file/PR from inside Zmili; actual Telegram reply and replay test; PWA offline/reload/logout on Android; two-account memory/approval isolation; original-keystore APK candidate build and device upgrade test.
