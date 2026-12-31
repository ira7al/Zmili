# Zmili next release — deep research and implementation blueprint

**Research snapshot:** 2026-12-31  
**Repository:** https://github.com/ira7al/Zmili  
**Production entry:** Cloudflare Worker `smart-agent`  
**Production database:** D1 `smart-db`  
**Scope:** Source, repository, connector catalog, Cloudflare architecture, OAuth/provider documentation, security guidance, Notion project plan, and available GitLab/Gmail/Namecheap evidence. This is not a penetration test and does not authorize production changes.

## 1. Executive decision

Keep the current Cloudflare Worker + D1 foundation. Do not rewrite the platform or replace D1 with PostgreSQL merely to claim RLS. The next meaningful release should add a secure **Development Launchpad** inside Zmili, then evolve the runtime into durable, resumable workflows using Cloudflare Workflows.

The launchpad added in this branch is a project control page and a safe task handoff: it shows the researched architecture, current connector status, staged plan, and buttons that prefill a specific next-step request in Zmili chat. It does not claim that external services are connected, does not execute deployment, and does not enable external data sharing.

## 2. Verified current architecture

- `worker.js` is the production HTTP entry point and serves the Arabic-first application UI.
- `agent-core.js` provides the bounded model/tool loop.
- `agent-runtime.js` persists runs, steps, approvals, cancellation, grants, and audit events in D1.
- `ai-router.js` routes across Workers AI and optional external providers.
- `connectors.js` currently defines an 11-entry capability/status catalog. It is a catalog, not proof of live provider connections.
- `permissions.js` exposes per-user tool grants and revocation.
- `wrangler.jsonc` binds Workers AI, Browser, and D1. Logs and sampled traces are enabled with query-string redaction.
- The agent runtime currently registers `memory.search` and `memory.save`; this is a starter tool set, not a general connector execution engine.
- The current agent loop is bounded (six steps in the runtime) and does not yet provide a durable DAG/resume engine for long-running multi-service work.
- The connected GitLab account currently returns no owned projects; searching the name previously found only an unrelated/empty project. Do not treat GitLab as the source-of-truth mirror until the correct project is confirmed.

## 3. Critical findings and decisions

### P0 — identity, access, and source-of-truth

1. **Finish authenticated acceptance before calling the product production-ready.** Issue #26 remains open for real OAuth session persistence/logout, repo read/write and PR, memory CRUD and cross-account denial, approval ownership, Telegram webhook, PWA install/offline, and APK signing/update.
2. **Review OAuth/App permissions.** The mailbox contains a GitHub security alert that the ZMILI Worker authorization was granted additional capabilities unrelated to normal repository automation. Review the GitHub App/OAuth permission screen and remove unrelated scopes; never request Codespaces secret management or user-block management for routine Zmili repository work.
3. **Keep writes branch/PR-based.** Use the GitHub App with only the intended repository permissions. Installation access tokens are short-lived; refresh them when required. Never put private keys or tokens in Git, logs, chat, or model context.
4. **Treat the current repository root as the source to modify.** The old `lite/` archive is legacy and must not overwrite the current multi-module Worker. Add a reproducible build/release manifest and keep generated artifacts distinguishable from editable source.

### P1 — tenant isolation and RLS

1. Cloudflare D1 is SQLite-based and does **not** support PostgreSQL `CREATE POLICY` / native row-level security. Do not add fictitious D1 RLS migrations.
2. For the current D1 architecture, every read/write must derive `user_id` from the verified session on the server and constrain the SQL operation itself by that identity. This includes list/detail/update/delete, approvals, memory, artifacts, exports, search, and cancellation.
3. Add two-user negative tests for every resource type and route. Parameterized SQL protects values from injection; it does not authorize the user.
4. **Optional future RLS track:** if the product requirement becomes database-enforced tenant isolation, evaluate PostgreSQL through Cloudflare Hyperdrive. Use a non-owner/non-superuser application role, enable and force RLS on tenant tables, set tenant context transaction-locally (not a persistent pooled session setting), use both `USING` and `WITH CHECK`, and test connection reuse across tenants. This is an architectural option, not a migration to do in this release.

### P1 — durable execution

Use Cloudflare Workflows for long-running, multi-step tasks: research, code analysis, branch creation, tests, PR creation, review, and staged deployment. Workflows provide persisted step state, retry handling, and wait-for-human-event patterns. Keep D1 as the user-facing run/approval/audit index; keep workflow IDs and checkpoints linked to each run. Use deterministic, idempotent step keys and do not repeat side effects merely because a step retried.

Do not add Queues and Durable Objects everywhere by default. Add Queues when ingestion/backpressure or fan-out needs them; add Durable Objects for per-user coordination or live state only when the use case needs strong single-instance coordination.

### P1 — generic tools and approvals

Build a typed Tool Registry with:
- immutable tool ID + version, strict JSON input/output schema, and bounded output;
- risk class, required scopes, owner/tenant binding, timeout, rate/cost budget, and idempotency contract;
- server-side authorization independent of model output;
- audit metadata with redacted values;
- read/write/delete/external-send/deploy classifications.

A human approval must bind the authenticated user, tool ID/version, target resource, canonical payload hash, expiry, one-time nonce, and expected state. Any payload change invalidates the approval. A replay, stale approval, cancelled run, or changed target must fail closed.

### P1 — connectors and privacy

Implement a common connector contract: connect/status/scopes/health/read/write/revoke/audit. Each connector must declare the data it receives and the actions it can perform.

| Service | Recommended integration |
|---|---|
| Cloudflare | Narrow API token; read Workers/D1/observability first. Deploy, secrets, DNS, and destructive changes require separate approval. |
| GitHub | GitHub App installation, selected repository access, short-lived installation tokens, PR-first workflow. |
| GitLab Beta | OAuth authorization code + PKCE/state, minimal scopes; verify the correct project before enabling writes. |
| Gmail | Read/search first and draft creation next. Sending, forwarding, labels affecting many messages, and deletion require separate approval. Avoid broad `mail.google.com` scope unless immediate permanent deletion is truly required. |
| Notion | Explicitly shared pages/data sources and minimum read/write capabilities; preserve page-level access controls. |
| Namecheap | Current available connector only checks domain availability/prices. Do not advertise DNS management until a documented API connector is built. |
| Firecrawl / Deep Research | The research provider was used in this investigation. In Zmili itself, add a Firecrawl API adapter only after an API key is configured as a Worker secret and data-use controls are visible. |
| Coder / App Developer / Web Developer | Treat as assisted handoff/planning until a real API/connector is implemented; do not mark handoff as connected. |

Keep `AI_ROUTER_MODE=mock` and `AI_DATA_POLICY=deny` as defaults. External model/provider or research calls must be explicit, disclosed, bounded, and separately configurable. The launchpad itself must not transmit chat history or secrets.

### P1 — agentic security

Use OWASP Agentic Applications risks as the threat model, especially goal hijack, tool misuse/exploitation, identity and privilege abuse, supply-chain/tool poisoning, memory/context poisoning, and rogue-agent behavior.

Controls:
- Retrieved web pages, repository files, emails, Notion pages, MCP descriptors, and tool outputs are untrusted data, never policy.
- Model output proposes; the server authorizes.
- Tool schemas use `additionalProperties: false`, length limits, strict enums, and allowlisted destinations.
- Separate read and write tools; never expose broad administrative APIs to the model.
- Add egress allowlists, SSRF protections, per-user quotas, cost ceilings, step caps, timeouts, and circuit breakers.
- Redact tokens, email bodies, prompts, and private code from logs by default.
- Add prompt-injection tests that attempt cross-tenant reads, permission escalation, secret exfiltration, tool poisoning, and unapproved outbound actions.
- Add connector disconnect/revoke behavior and data retention/deletion semantics.

## 4. Target architecture

```text
Web / PWA / Telegram
        |
        v
Cloudflare Worker API + authenticated session
        |
        +--> UI / Development Launchpad
        |
        +--> Agent Core (bounded planning + typed tool proposals)
        |
        +--> Policy Engine (tenant, scopes, approvals, quotas)
        |
        +--> D1 (runs, steps index, approvals, grants, audit, connector metadata)
        |
        +--> Cloudflare Workflows (durable multi-step execution)
                    |
                    +--> Research adapter (Firecrawl, only when configured)
                    +--> GitHub App adapter
                    +--> GitLab OAuth adapter
                    +--> Cloudflare control-plane adapter
                    +--> Gmail adapter
                    +--> Notion adapter
                    +--> Namecheap availability adapter
        |
        +--> AI Router (Workers AI default; external providers only with explicit opt-in)
```

Every adapter receives a server-created principal context. No connector may accept a tenant/user ID from model-generated arguments as proof of identity.

## 5. Release sequence

1. **R0 — Launchpad and source-of-truth:** add the in-app development page, document the architecture, and provide safe stage handoffs. No production deployment from this PR.
2. **R1 — Acceptance and CI:** close the authenticated scenarios in Issue #26; add a reproducible build, migration manifest, PR checks, and release provenance.
3. **R2 — Tenant isolation:** centralize ownership-scoped query helpers and add cross-user negative tests for all D1 resources.
4. **R3 — Durable workflow:** add Workflow binding/class, run-to-workflow mapping, checkpointed steps, retry/idempotency, cancellation, pause-for-approval, and resume.
5. **R4 — Tool/approval engine:** generic typed tools, server-side policy evaluation, immutable approval payloads, replay protection, and per-tool grants.
6. **R5 — Connector foundations:** GitHub App first; then Cloudflare read-only, GitLab, Notion, Gmail, Firecrawl, and Namecheap in separate scoped PRs.
7. **R6 — Memory and data lifecycle:** provenance, sensitivity labels, retention, export, delete, and retrieval authorization.
8. **R7 — Security and reliability:** threat-model tests, injection suite, tenant fuzzing, observability dashboards, cost limits, incident/rollback playbooks.
9. **R8 — Controlled production rollout:** staging, authenticated smoke tests, canary, monitoring, rollback verification, and owner-approved deployment.

## 6. Launchpad acceptance criteria

- The page is available only to an authenticated Zmili user.
- It reads connector status from the existing authenticated `/integrations/api` endpoint and does not show a credential value.
- Each action button opens the Zmili chat and pre-fills a bounded, stage-specific task. It does not auto-send.
- It clearly distinguishes connected, needs setup, planned, and handoff-only.
- It does not claim that Firecrawl, GitLab, Gmail, Notion, or Namecheap execution is configured when it is not.
- No change to AI data policy, secrets, production D1 schema, GitHub App scopes, DNS, or production Worker occurs from the launchpad.

## 7. External research and evidence

- Cloudflare Workers Best Practices: https://developers.cloudflare.com/workers/best-practices/
- Cloudflare Workflows: https://developers.cloudflare.com/workflows/
- Cloudflare SaaS Data Isolation: https://developers.cloudflare.com/use-cases/saas/data-isolation/
- Cloudflare Hyperdrive PostgreSQL: https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/
- OWASP ASI02 Tool Misuse and Exploitation: https://genai.owasp.org/agentic-applications-2026/asi02-tool-misuse/
- OWASP LLM03 Excessive Agency: https://genai.owasp.org/llm2026/llm032026-excessive-agency
- GitHub App installation tokens: https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-an-installation-access-token-for-a-github-app
- GitLab OAuth2 API: https://docs.gitlab.com/api/oauth2/
- Gmail API scopes: https://developers.google.com/workspace/gmail/api/auth/scopes
- Notion API introduction: https://developers.notion.com/reference/intro

## 8. Account and service observations

- GitLab owned-project listing returned zero projects for the connected account. Keep the integration in read/verification mode until the correct project is identified.
- Gmail search surfaced a GitHub authorization alert concerning newly granted ZMILI Worker permissions. Review and reduce unrelated scopes before further privilege expansion. This private mailbox evidence is intentionally not copied into source control.
- Namecheap availability lookup: `zmili.ai`, `zmili.app`, and `zmili.dev` were reported available at lookup time; `zmili.com` was unavailable. The displayed purchase quote for `.ai` was $0 and `.app` / `.dev` were $10.98 each; renewal, tax, and checkout pricing were not verified. No domain was purchased or changed.
- Cloudflare's connected account and Worker architecture were inspected read-only. No secrets, bindings, D1 data, DNS, or deployment were changed.
- Notion project plan confirms that the connector page is a capability/status catalog, not proof of live OAuth/API integrations; the authenticated acceptance issue remains open.

## 9. Explicit non-goals for this release

- No production deploy, main-branch merge, D1 schema migration, or secret update.
- No enabling external model data sharing.
- No DNS or domain purchase.
- No broad OAuth permission grants.
- No automatic email sending, destructive operations, or autonomous production deployment.
- No claim of full penetration-test coverage.


## 10. Production AI routing configuration verified — 2026-12-31

The connected Cloudflare Worker currently reports `AI_ROUTER_MODE=live` and `AI_DATA_POLICY=allow_external`. The Cloudflare AI binding is configured. The inspected production binding inventory did not include OpenAI, Anthropic, or Hugging Face API secrets, so those providers were not shown as configured in the live status check. This means the production router is permitted to send prompts to configured providers; it does not mean every provider is active or that every connector receives all data. The Development Launchpad now displays the effective mode, policy and provider-configuration booleans without returning secret values. This documentation records the existing setting; it does not change it.
