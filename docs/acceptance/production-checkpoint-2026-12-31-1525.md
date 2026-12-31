# Production acceptance checkpoint — 2026-12-31 15:25 UTC

## Scope

GitLab remains deferred by owner direction. Active delivery path: GitHub Actions, GitHub, Cloudflare Workers, and D1.

## Source and CI

- Repository: `ira7al/Zmili`.
- Latest main commit: `99d6a9c942341a9425a188da57e11a20e1ece4fa`.
- Main Worker Validation run `52990120226`: success.
- Main Agent Core run `52990120201`: success.
- PRs #147, #148, #149, #150, #152, #153, #155, and #156 are merged. PR #152 adds Worker-level route E2E tests; PR #153 adds workflow-draft security checks to source-attested production smoke tests; PR #155 adds actionlint to validate all GitHub Actions workflows; PR #156 adds a fail-closed APK candidate workflow using only the original signing key, a reproducible D1 migration, and a direct owner runbook.

## Production Worker

- Worker: `smart-agent`.
- Current version: **151**, 100% traffic.
- Version ID: `f5d86c15-a0fb-4c50-8379-7f28a480337a`.
- Deployment ID: `48dec282-b27e-474d-9f6d-bea72c7a673a`.
- Created: `2026-12-31T15:25:14Z`.
- Read-only inspection of the deployed bundle confirms the account-backed `/workflow-drafts` route, owner-scoped SQL, 20-draft retention, and premium CSS for Command Center, Mission Control, Connectors, and Permissions.
- The version has no `ZMILI_BUILD_COMMIT` marker. Its content is consistent with the merged main changes, but exact source-to-deployment parity is not cryptographically attested yet.
- The source-attested deployment workflow from PR #147 is active in GitHub Actions but has not been dispatched. Version 151 was deployed by Wrangler outside that workflow.
- D1 schema was initialized additively: `workflow_drafts` and `idx_workflow_drafts_owner_updated` now exist. No user rows were inserted, updated, or deleted. Live authenticated save/load/delete remains untested.

## Feature acceptance

| Area | Current evidence | Status |
|---|---|---|
| CI and regression tests | PR #150 validation and main Worker/Agent Core checks succeeded; workflow draft tests cover owner scoping, validation, update/delete denial, and retention | Automated tests passed |
| Premium UI | Updated CSS is present in deployed Worker bundle for Command Center, Mission Control, Connectors, and Permissions | Deployed; visual device review open |
| Workflow drafts | Account-scoped D1 API and cross-device UI are present in deployed bundle; D1 table/index initialized; module and Worker-route E2E tests passed; no authenticated real-user read/write performed | Code deployed; live acceptance open |
| Workflow execution | Not implemented; UI clearly states drafts do not run | Open |
| Worker source provenance | v151 has no Git commit/run markers; source-attested release workflow exists but has not run | Open |
| PWA/offline | Automated service-worker/cache tests pass | Android device acceptance open |
| GitHub login/session | Prior owner check confirmed identity/repository permission; reload/logout retest still open | Partial |
| GitHub in-app branch/file/PR | Connector functions exist; operation from inside Zmili UI not demonstrated | Open |
| Memory and approvals | Synthetic tenant-isolation and approval-payload tests pass | Two real accounts and complete lifecycle open |
| Telegram | Two historical failed runs remain in D1; no successful live Telegram reply recorded | Open |
| Multi-agent collaboration | Role cards remain proposals; no coordinator delegation/handoffs are active | Not implemented |
| Android APK | Current workflow produces a debug-only APK with a fresh debug key | Not a production upgrade; original signing key required |
| Visual reference | Pinterest short link could not be inspected | Reference parity not assessed |

## Additional automated coverage merged after v151

- PR #152: Worker-route E2E tests prove unauthenticated requests return 401, cross-origin writes return 403 before D1 access, and authenticated list/create operations are owner-scoped.
- PR #153: source-attested production deployment smoke tests now include `/workflow-drafts` unauthorized and cross-origin mutation checks.
- PR #152 Worker Validation run succeeded: https://github.com/ira7al/Zmili/actions/runs/52991272128
- PR #153 Worker Validation run succeeded: https://github.com/ira7al/Zmili/actions/runs/52991363529
- PR #155 Worker Validation (including actionlint across all existing workflows) succeeded: https://github.com/ira7al/Zmili/actions/runs/52991900464
- PR #156 Worker Validation (including actionlint of the new production APK workflow) succeeded: https://github.com/ira7al/Zmili/actions/runs/52992378078
- PR #156 Agent Core checks succeeded: https://github.com/ira7al/Zmili/actions/runs/52992378071

## Required production environment for source-attested release

The owner-facing exact steps and direct workflow/settings links are now in [OWNER-ACTIONS-TO-CLOSE-RELEASE.md](OWNER-ACTIONS-TO-CLOSE-RELEASE.md).

The GitHub `production` environment must have:
- `CLOUDFLARE_ACCOUNT_ID` variable.
- `CLOUDFLARE_API_TOKEN` secret with least-privilege Workers Scripts Write access.
- Required reviewers enabled.

The workflow is manual and main-only. It dry-runs Wrangler, deploys with commit/run markers, verifies Cloudflare version metadata and 100% traffic, then smoke-tests public and protected routes. No credentials were created or changed in this checkpoint.

## Safety and next gates

- No DNS or account-role changes.
- No secrets or signing-key changes.
- No destructive D1 operation.
- No APK published as an upgrade.
- PR #144 remains separate and requires review.
- Do not increase the verified project completion percentage based only on merged code or synthetic tests.

Remaining real acceptance gates: authenticated draft save/load/delete on two real sessions, source-attested production deployment, GitHub branch/file/PR from inside Zmili, actual Telegram reply and replay test, PWA offline/reload/logout on Android, two-account memory/approval isolation, real coordinator/specialist execution, and running the new original-keystore APK candidate workflow after the owner configures the original key and expected fingerprint.
