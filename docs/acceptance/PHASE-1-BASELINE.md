# Phase 1 — Acceptance baseline

**Status:** in review; no production acceptance is claimed by this document.  
**Base:** `main` at `efcd13ed61e6c6281a2682fb231cf17c7530a505`  
**Scope:** establish a repeatable, evidence-based acceptance gate before architecture changes.

## Evidence classes

1. **Automated / synthetic:** deterministic unit, route, security and mocked-provider tests in GitHub Actions. These prove code behavior under the test harness only.
2. **Live / anonymous:** public HTTP smoke checks and unauthenticated protected-route redirects. These prove reachability and boundary behavior, not authenticated account workflows.
3. **Owner-run / real account or device:** actions performed in Zmili with real independent accounts, Telegram, Android Chrome or a signed APK. These remain open until timestamped evidence is attached.

Never convert class 1 or 2 evidence into class 3 acceptance.

## Acceptance matrix

| Area | Automated evidence | Owner-run evidence still required |
|---|---|---|
| Authentication/session | `tests/auth-session-lifecycle.test.mjs`, `tests/github-oauth-flow-e2e.test.mjs` | Real GitHub login, reload persistence, logout and rejection of the old session |
| Repository operations | `tests/github-app-repository-e2e.test.mjs` | Use Zmili's authenticated UI to list a repository, create a disposable branch/file and open a PR |
| Memory isolation | `tests/memory-route-isolation.test.mjs`, `tests/agent-memory-isolation.test.mjs` | Two independent accounts prove read/write isolation |
| Approvals | `tests/agent-approvals-route-e2e.test.mjs`, `tests/agent-approval-approve-flow.test.mjs` | Two-account approve/deny and cross-account denial |
| Telegram | `tests/telegram-webhook-security.test.mjs` | Owner configures webhook; real private message receives a reply; replay is deduplicated |
| PWA/mobile | `tests/pwa-offline.test.mjs`, `mobile-auth.test.mjs` | Android Chrome install/offline/update and real-device PKCE/session restore/revoke |
| Release artifact | `.github/workflows/apk-production-candidate.yml` | Candidate signed with original production key, certificate matches, update installs over current app |

## Phase 1 exit criteria

- [ ] Acceptance matrix and evidence classes are reviewed.
- [ ] Dedicated CI test validates the matrix and confirms the dedicated test is wired into Worker Validation.
- [ ] Agent Core and Worker Validation checks pass on the PR head.
- [ ] Owner-only items remain visibly open until real evidence is attached.
- [ ] No merge, deployment, environment change, privacy-policy change, secret read, or secret write is part of this phase.

## Following phases (not implemented by Phase 1)

1. Tenant isolation and Cloudflare security hardening.
2. Cloudflare Workflows and durable orchestration.
3. Tool Registry, capability grants and approval policy.
4. Real provider connectors and OAuth lifecycle.
5. Memory provenance, retention, redaction and monitoring.
6. Isolated staging acceptance and promotion gates.

Each phase must use a separate branch and PR. Production merge/deploy and any privacy or secret changes require separate explicit owner approval.
