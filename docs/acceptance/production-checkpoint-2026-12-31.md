# Production acceptance checkpoint — 2026-12-31 15:16 UTC

## Scope

GitLab is intentionally deferred. The active delivery path is GitHub Actions, GitHub, Cloudflare Workers and D1. No GitLab repository is required for the remaining work.

## Verified source and production state

- GitHub repository: `ira7al/Zmili`.
- `main` HEAD: `dab194c563cdcf06259912d4488e840fd9b33303`.
- The main-branch Worker Validation run `52987485001` completed successfully.
- Cloudflare Worker `smart-agent` version **147** is receiving **100%** traffic under deployment `f3fbcd14-96a2-4401-804d-86a6c2b5c528`.
- Version 147 was created at `2026-12-31T15:08:12Z`. Cloudflare metadata identifies a Wrangler upload but does not include a Git commit SHA. Therefore, the deployment is live, but exact source-to-deployment parity is not yet proven.
- The Worker is connected to the production D1 database `smart-db`; the live database currently contains 21 SQLite tables. D1 has no PostgreSQL-style native RLS: isolation must be enforced by authenticated server-side queries and negative tests.
- The deployed architecture diagram was read from Cloudflare and is available in the conversation's architecture card.

## Acceptance evidence and remaining gates

| Area | Current evidence | Status |
|---|---|---|
| CI and static validation | Main Worker Validation run 52987485001 succeeded | Verified |
| Worker production deployment | Version 147 at 100% traffic; no Git SHA marker | Live, provenance open |
| Public PWA/offline | Automated service-worker/cache tests exist and pass in CI | Synthetic only; Android acceptance open |
| GitHub login/session | Owner previously confirmed `/me` returns the signed-in identity and repo permission | Partial; reload/logout retest open |
| GitHub in-app branch/file/PR | Connector operations exist; use from Zmili UI not yet demonstrated | Open |
| Memory and approvals | Tenant-isolation and payload-bound approval tests exist | Synthetic only; two real accounts and full lifecycle open |
| Telegram | D1 still shows two historical failed Telegram runs; no successful live reply recorded | Open |
| Multi-agent collaboration | Command Center explicitly labels specialist roles as proposed; automatic delegation is not active | Not implemented |
| Workflow builder | UI saves browser-local drafts; cloud persistence and execution are not active | Partial |
| Android APK | Current workflow creates a debug-only APK with a newly generated debug key | Test artifact only; not a production upgrade |
| Visual redesign | Pinterest reference short URL could not be inspected in this environment | Awaiting accessible reference; do not claim visual parity |

## Source-attested deployment workflow

Added `.github/workflows/deploy-production.yml` as a manually triggered, main-only deployment path. It:

1. Requires an explicit `deploy` selection and the GitHub `production` environment.
2. Requires `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in that environment.
3. Runs the pinned Wrangler dry-run before deployment.
4. Adds the immutable Git commit SHA and Actions run ID as non-secret Worker variables.
5. Reads Cloudflare's resulting version and deployment, verifies both markers, and requires 100% traffic on that version.
6. Runs production public-route and auth-gate smoke tests.

Before the workflow can deploy, the repository owner must configure the `production` environment, add the account ID variable and a least-privilege Workers Scripts Write token, and enable required reviewers for that environment. No credential was created, copied, or changed by this checkpoint. The workflow does not run automatically on merge.

## Safety

- No D1 migration or production data write was performed.
- No DNS, account-role, secret, or signing-key change was performed.
- No APK was published as an upgrade.
- Open PR #144 remains separate and requires review; it was not merged by this checkpoint.
- Do not close issue #26 or increase the verified project percentage based on CI-only or documentation-only evidence.
