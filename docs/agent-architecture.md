# Zmili Agent Architecture — Research and Implementation Baseline

**Status:** Proposed architecture; not a description of Instinct's private implementation.  
**Repository baseline:** \`main\`, reviewed 2026-12-30.  
**Production runtime:** Cloudflare Worker \`smart-agent\`, D1 \`smart-db\`.

## 1. Instinct: documented behavior vs. unknown internals

### Publicly documented or reported
- Instinct describes itself in its Terms as an AI-powered personal assistant that can generate outputs and take actions on a user's behalf through connected third-party services.
- Its public Privacy Policy describes user-connected services, controls over activities, oversight, approval-dependent decisions, data processing, and a Vault feature with a distinct training-use statement.
- Public reporting describes messaging/voice interfaces, connected email and calendar services, and a persistent cloud computer/browser as observed or described capabilities.
- TechCrunch reported early-user concerns involving retained email data after disconnecting integrations, broad data-use language in terms, phishing/prompt-injection exposure, and an email reportedly sent without approval. These are reported incidents and concerns, not proof that every user or every session experiences them.

### Not publicly established
Instinct's exact model choices, prompts, planning algorithm, memory schema, internal tool protocol, execution scheduler, computer isolation model, and source code are not publicly established by the sources reviewed here. Zmili must not claim to reproduce those internals.

### Sources
- https://instinct.com/terms
- https://instinct.com/privacy-policy
- https://techcrunch.com/2026/08/24/instincts-powerful-ai-assistant-is-raising-privacy-and-security-concerns/
- https://builtin.com/articles/instinct-ai

## 2. Existing Zmili baseline

### Present in the current Worker / D1
- GitHub OAuth login and session handling.
- Web chat with per-user and service token quotas.
- AI adapters for Cloudflare Workers AI, OpenAI Responses, Anthropic Messages, and Hugging Face Inference Providers.
- Task classification and provider fallback. \`AI_PROVIDER_ORDER\` is a strict allow-list.
- Default \`mock\` mode and \`AI_DATA_POLICY=deny\`; external model/tool traffic requires explicit opt-in.
- D1 tables observed in production: \`sessions\`, \`usage\`, \`memories\`, \`events\`, \`approvals\`, \`tokens\`, \`tg_history\`, and \`lessons\`.
- Basic user-scoped notes and event history.
- Approval queue for GitHub repository changes.
- Telegram private-chat webhook, deduplication, short chat history, notes, and read-oriented commands.
- Read-only browser/MCP commands and a PWA interface.

### Not yet present as a unified system
- A durable Agent Run state machine and resumable execution.
- A generic, discoverable Tool Registry with typed schemas and per-tool scopes.
- A planner that emits validated DAGs and tracks dependencies.
- A generic approval engine for external writes, deletes, payments, and deployments.
- Typed, searchable, versioned memory with retention and deletion semantics.
- A shared task API consumed by both Web and Telegram.
- A model adapter contract for structured tool calls, token budgets, and cancellation.
- An end-to-end evaluation suite proving that tool results satisfy user goals.

## 3. Proposed architecture

\`\`\`text
Web / Telegram
      |
Identity + tenant context + request policy
      |
Task API / Agent Run state machine
      |
Planner -> validated DAG -> scheduler
      |                       |
Brain / Model Router          |
      |                       v
Cloudflare AI / OpenAI / Claude / HF   Tool Registry
                                      |-- native Worker tools
                                      |-- MCP adapters
                                      |-- REST / OAuth connectors
                                      |-- browser / isolated execution
      |                       |
      +---- observations <----+
      |
Verification + audit + memory write
      |
D1 durable metadata / R2 artifacts / Queues or Workflows when needed
      |
Web and Telegram progress/results
\`\`\`

### Core contracts
1. **Identity:** every run, memory item, tool credential, approval, and artifact is scoped to a stable internal user ID.
2. **Run:** \`run_id\`, \`user_id\`, goal, status, timestamps, cancellation flag, plan version, and final verification.
3. **Step:** \`step_id\`, \`run_id\`, dependencies, tool/model, input reference, status, attempts, idempotency key, output reference, and error code.
4. **Tool:** name, version, description, JSON input schema, output schema, required scopes, risk class, timeout, rate limit, idempotency behavior, and verification strategy.
5. **Approval:** binds the user, exact action, exact target, canonical input hash, expiry, and one-time decision. Any material input change invalidates approval.
6. **Memory:** typed records with provenance, confidence, timestamps, sensitivity, retention, and user-controlled deletion. Secrets never enter ordinary memory.
7. **Audit:** append-only events with redacted summaries; raw credentials and unnecessary private content are excluded.

## 4. Proposed D1 entities

- \`agent_runs\`: one durable record per user task.
- \`agent_steps\`: ordered or DAG-linked step state, retries, and idempotency.
- \`tool_registry\`: tool metadata and enabled state; executable code remains in trusted adapters.
- \`tool_grants\`: per-user/per-connector scopes and revocation state.
- \`agent_approvals\`: exact action approval records.
- \`memory_items\`: typed and versioned user memories with provenance and retention.
- \`run_artifacts\`: metadata and R2 object references, not large blobs in D1.
- \`audit_events\`: redacted append-only execution history.

Use D1 for the current single-Worker deployment. Add Queues/Workflows only when durable background execution or retries exceed request-lifecycle limits. Use Durable Objects only for truly concurrent session coordination. Do not add PostgreSQL, Python, Docker, or Vectorize until a demonstrated requirement justifies their operational cost.

## 5. Security invariants

- Default deny for external model providers and tools.
- Tool authorization is enforced server-side for every invocation; model output never grants authority.
- Tool outputs and retrieved documents are untrusted data, never policy instructions.
- External writes, deletes, payments, messages, OAuth scope expansion, and production deployments require an explicit approval record.
- Approval is bound to an immutable action payload hash and expires.
- Every tool has a narrow scope, timeout, quota, and idempotency policy.
- Tenant ownership is checked in every D1 query and object lookup.
- Disconnecting a connector revokes credentials and prevents future use; deletion workflows remove derived copies according to a documented retention policy.
- Cancellation is checked before each step and before each side effect.
- Audit events redact secrets and minimize private content.

## 6. Ordered implementation plan

1. Research and baseline audit (completed in this document).
2. Agent Core contract and deterministic loop (first implementation slice).
3. D1 migrations and durable run/step persistence.
4. Generic tool registry, schema validation, scopes, and idempotency.
5. General approval engine with immutable payload hashes.
6. Planner and DAG scheduler, followed by resume/cancel and retries.
7. Typed memory, provenance, retrieval, deduplication, and deletion.
8. Structured model tool-call adapters and router budgets.
9. Shared Web task API and live progress.
10. Telegram adapter to the same run/task API and approval flow.
11. Security tests, tenant-isolation tests, prompt-injection tests, and end-to-end evaluations.
12. Controlled rollout, observability, and operational runbooks.

## 7. Current limitations and risks

- The deployed app is the lightweight Worker version; do not assume any separate full source tree is deployed.
- The current Telegram handler is a chat/command adapter, not a full task runner.
- Current memory is a small list of plain-text notes, not semantic or episodic memory.
- Current approvals cover a specific GitHub PR workflow, not arbitrary tools.
- Current model router normalizes text responses; it is not yet a structured function-calling agent loop.
- Public browser/MCP content can contain prompt injection; isolation and provenance checks must precede any write-capable tool.
- The current Telegram webhook setup route should be restricted to an authenticated owner/admin before it is exposed as a general integration-management action.
- Provider credentials and paid usage remain opt-in; current budget target is zero.

## 8. Release gates

No production deployment until:
- Agent Core tests and Worker validation pass.
- D1 migration is tested on a non-production database and is backward-compatible.
- Authorization, tenant isolation, approval binding, idempotency, and cancellation tests pass.
- The deployed Worker version and smoke tests are verified.
- Any production-impacting action has explicit user approval.


## 9. Live implementation status — 2027-01-01

This is the current verified implementation boundary; it supersedes the earlier 2026-12-30 baseline where they differ.

### Implemented in source
- GitHub OAuth/session routes, owner-only repository access, same-origin mutation checks, protected approval flows, and synthetic tenant-isolation tests.
- Agent runtime with persisted runs, steps, audit events, tool registry, per-user tool grants, approval payload hashes, expiry and cancellation.
- The current default tool registry seeds `memory.search` and `memory.save`; it is not yet a general-purpose MCP server or a fully connected external-tool catalog.
- Team orchestration performs a coordinator-generated plan of two or three specialist text tasks, runs the specialist model calls concurrently, stores artifacts, and synthesizes a final response. Specialist agents do not execute tools or external side effects.
- User notes are D1-backed and scoped by internal user ID. Telegram chat history is D1-backed and scoped by Telegram chat. Web chat history is currently local in deployed production; PR #209 adds per-user D1 persistence and is merged but awaits the protected production deployment.
- GitHub repository activity has a private Worker, D1 activity/digest tables and hourly schedule. Contents: Read works; Issues: Read is still missing from the GitHub App installation.
- PWA service-worker/offline behavior, OAuth flows, Telegram webhook security and multi-agent ownership have synthetic CI coverage. Synthetic checks are not real account/device acceptance.

### Production-only privacy and deployment facts
- The production router is configured `AI_ROUTER_MODE=live` and `AI_DATA_POLICY=allow_external`. This differs from the old baseline's mock/deny configuration: task/chat content may be sent to configured external model providers. Do not describe production as deny-by-default.
- Production Worker source markers still point to commit `b8676a7a09386a5c39b5f9c66f4ce3cadc09fb8a`, while current main is `4c7d4286f29b8fe34e9025912aeef291b33313ae`. The merged conversation persistence and activity observability changes are not live until the protected source-attested deployment completes.
- No verified production backup/restore drill exists. Runtime table definitions currently lack actual foreign-key clauses; add them only through a tested, backed-up migration.
- The GitLab `fixPlan` group is visible but has no visible projects. GitHub is the only confirmed source of truth.

### Remaining acceptance
- Real owner OAuth/session lifecycle and two independent account isolation test.
- GitHub App Issues: Read-only permission update and verified successful issue import.
- Real Telegram private-message reply and deduplication.
- Real Android PWA install, offline fallback and update activation.
- Original-keystore APK signing and update compatibility.
- Dedicated private D1 backup, restore drill, then a backward-compatible foreign-key migration plan.
- Production source attestation for current main and live verification of the newly added web conversation history API.
