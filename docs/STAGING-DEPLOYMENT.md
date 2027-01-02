# Zmili staging deployment

## Environment boundary

- Staging Worker: `smart-agent-staging` at `https://smart-agent-staging.ira9al.workers.dev`.
- Staging D1: `smart-agent-staging` (`80a27d02-c786-45fb-a78f-20c2ba312d71`), separate from production `smart-db`.
- Staging release-audit Workflow: `zmili-release-audit-staging`, pointed only at the staging Worker and staging D1.
- Staging AI policy is deliberately fixed to `AI_ROUTER_MODE=mock` and `AI_DATA_POLICY=deny`. No external provider data is sent.
- The staging config intentionally has no custom production domain, no production cron triggers, and no production D1 binding.
- Staging observability remains disabled to preserve its existing privacy/telemetry setting; enabling persistent traces or logs requires a separate explicit approval.

## One-time GitHub environment setup

Open the repository's GitHub Actions environments and create an environment named **staging**. Add:

- Secret: `CLOUDFLARE_API_TOKEN` — a separate, narrowly scoped token for the staging Worker and staging D1 only.

Do not reuse a broad production token if a staging-only token can be issued. Never commit or paste the token into source, issues, pull requests, or chat. No secret is stored in this repository.

## Deployment

The workflow `.github/workflows/deploy-staging.yml` deploys only from the `staging` branch or from a manually confirmed dispatch on that branch. It deploys the release-audit Workflow first, then the staging Worker, verifies source commit/run markers, the exact staging D1 binding, mock/deny AI policy, and 100% traffic, and smoke-tests public and protected routes.

To dispatch manually, choose branch `staging`, set `confirm_staging=deploy`, and wait for the protected staging environment checks. A push to `staging` also starts the same workflow. The account identifier is configured in the workflow; the staging API token is the only required GitHub secret. Missing credentials fail closed before any deployment.

## Post-deploy acceptance

The staging workflow is considered successful only when both deployed scripts carry the exact source commit and run markers, bind to the staging D1 UUID, retain mock/deny AI policy, and receive 100% traffic. Route checks must return:

- `GET /about`: HTTP 200.
- `GET /command-center`: HTTP 302 (owner sign-in required).
- `GET /agent/runs`: HTTP 401 (unauthenticated API access denied).

A failed check blocks acceptance; it does not authorize changes to production resources.


## Acceptance boundaries

- No production Worker, domain, database, secret, or traffic is changed by this staging workflow.
- No production scheduled tasks or Activity service binding are enabled in staging.
- Real owner OAuth and any external AI provider remain out of scope until a separate explicit approval and staging-specific credential setup.
