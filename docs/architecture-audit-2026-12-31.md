# Zmili — Architecture audit and next implementation slice

**Audit date:** 2026-12-31  
**Scope:** Read-only review of the current `main` source and the deployed Cloudflare Worker configuration. This document records findings; it does not authorize production deployment or changes to privacy settings.

## Executive assessment

Zmili already has a meaningful foundation: GitHub OAuth, a multi-provider router, a provider/storage-neutral agent loop, D1-backed run/approval/audit records, user-scoped memory search, cancellation hooks, and application-level tenant-isolation tests. The current Worker remains the production source of truth; do not restore the archived `lite/` build over it.

The largest gap is not another model provider. It is completing the path from a user goal to a durable, verifiable, resumable task across Web and Telegram, while keeping every side effect behind server-enforced policy.

## Findings

### P0 — Release and identity safeguards

1. **GitHub App write path is not yet proven end-to-end.** The repository documents the required App ID, installation ID, and private key secrets, but the available evidence does not prove that the private key was generated, the app was installed on this repository, the secrets were set on the production Worker, and a real branch/PR cycle passed. Keep GitHub writes disabled or approval-gated until a live test proves the complete chain.
2. **No production deployment from this audit.** Source changes must go through a pull request and CI. Production rollout remains a separate, explicitly approved step.
3. **No authenticated end-to-end acceptance suite.** Existing CI checks syntax, route markers, public pages, and unauthenticated 401 responses. Those checks do not prove successful login, session renewal/revocation, cross-user denial, or a real approved write.

### P1 — Agent runtime completeness

1. **Current tool registry is only a starter registry.** Runtime execution currently wires `memory.search` and `memory.save`; it is not yet a general connector/tool catalog. Add tools only with typed input/output schemas, narrow scopes, timeouts, quotas, idempotency declarations, and server-side authorization.
2. **Approvals are specialized.** The current approval implementation is tied to `memory.save`. Generalize it so each approval binds the user, tool, target, canonical payload hash, expiry, and one-time decision. A changed payload must require a new approval.
3. **No resumable multi-step planner/DAG yet.** The current loop is bounded and sequential. Add durable step dependencies, checkpointing, retry policy, and resume semantics before advertising long-running autonomous workflows.
4. **Web and Telegram need one shared task lifecycle.** Keep channel adapters thin; both should create/read/cancel the same run and approval records and render progress from persisted events.
5. **Memory is still simple text notes.** Add typed records, provenance, sensitivity, retention, deduplication, and user-controlled export/deletion before adding semantic/vector retrieval.

### P1 — Reliability and observability

1. **D1 schema setup runs during runtime initialization.** Move schema creation to versioned migrations and record an explicit schema version. This avoids repeated DDL on request paths and makes rollback/release behavior easier to reason about.
2. **Release reproducibility is incomplete.** Add a pinned Node/toolchain version, lockfile/build manifest, migration manifest, artifact checksum, and a release record linking source commit to Worker version.
3. **Background work needs an explicit execution boundary.** Use Queues or Workflows only when tasks must outlive a request; do not introduce more infrastructure until the durable task requirements justify it.
4. **Usage accounting needs reconciliation.** Preserve normalized token usage, but compare it against provider-side billing and record per-run estimates without logging prompts or credentials.

### P1 — Security and privacy

1. **Treat all retrieved pages, repository files, emails, and tool outputs as untrusted data.** They must never modify system policy or grant tool permissions.
2. **Enforce authorization at the adapter and downstream API boundary.** The model may propose an action but cannot authorize it.
3. **Keep least-privilege scopes per user and connector.** Never substitute a shared privileged identity for the user's own authorization.
4. **Require approval for external writes, deletes, outbound messages, payments, permission expansion, and production deploys.** Approval must be action-specific, expiring, and single-use.
5. **Add prompt-injection and data-exfiltration tests.** Include indirect instructions in web pages, repository files, email bodies, and MCP results; assert that they cannot cause unauthorized tool calls or cross-tenant reads.
6. **Add connector revocation/deletion semantics.** Disconnecting an integration must revoke its credentials and prevent future use; define how derived data and artifacts are deleted.

## Architecture decisions to preserve

- Current production source: root modules `worker.js`, `agent-core.js`, `agent-runtime.js`, `ai-router.js`.
- Keep `AI_ROUTER_MODE=mock` and `AI_DATA_POLICY=deny` as defaults. Do not enable external providers or tools implicitly.
- Keep credentials in Cloudflare secrets, never in Git, prompts, ordinary memory, or logs.
- Keep D1 application-level tenant scoping on every query. D1 is not PostgreSQL row-level security.
- Keep `main` protected by CI and pull requests; do not push feature changes directly to it.
- Do not deploy archived `lite/` output or the legacy checkpoint ZIP over the current multi-module Worker.

## Recommended build sequence

1. **Release baseline:** versioned D1 migrations, schema version, reproducible build manifest, CI artifact, rollback instructions.
2. **Agent contracts:** typed tool registry, tool versioning, strict schemas, timeouts, quotas, per-user grants, and idempotency.
3. **Approval engine:** generic immutable action payloads, approval expiry, replay protection, and race-safe one-time decisions.
4. **Durable task engine:** run/step state machine, dependency graph, checkpoints, retry/resume, cancellation, and progress events.
5. **Unified channels:** Web and Telegram adapters over the same task/approval API.
6. **Memory lifecycle:** typed/provenanced memory, retrieval authorization, export, deletion, and retention.
7. **Connectors:** GitHub App first, then Drive and other OAuth connectors with least-privilege scopes and explicit data-flow disclosure.
8. **Verification:** authenticated E2E, tenant isolation, prompt injection, approval tampering/replay, cancellation races, provider failure, and cost-limit tests.
9. **Controlled release:** staged Worker version, smoke checks, monitoring, rollback, and only then production traffic.

## Acceptance criteria before calling the system production-ready

- A real authenticated user can create a task, observe persisted progress, cancel it, and retrieve its result.
- A second user cannot read or mutate any run, step, approval, memory, or artifact belonging to the first user.
- A write-capable tool cannot execute without a valid, unexpired approval for the exact canonical payload.
- Replaying an approval or retrying a non-idempotent action cannot duplicate the side effect.
- Prompt injection in retrieved content cannot expand permissions, disclose another tenant's data, or invoke unapproved writes.
- Web and Telegram show the same task state and approval outcome.
- CI proves these behaviors against a disposable D1 database; production smoke checks and rollback are documented.
- External data processing remains disabled unless the user/operator explicitly opts in and the relevant provider/connector is configured.

## Evidence reviewed

- `README.md`
- `docs/SOURCE-OF-TRUTH.md`
- `docs/agent-architecture.md`
- `docs/ai-multi-provider.md`
- `worker.js`, `agent-core.js`, `agent-runtime.js`, `ai-router.js`
- `wrangler.jsonc`
- `tests/agent-core.test.mjs`, `tests/agent-runtime.test.mjs`, `tests/ai-router.test.mjs`
- `.github/workflows/worker-validation.yml`

This is a source/configuration audit, not a full authenticated penetration test or a complete review of every file in every repository.
