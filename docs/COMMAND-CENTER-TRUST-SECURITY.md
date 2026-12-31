# Zmili Command Center & Trust and Security — Design Specification

**Status:** Design baseline for staged implementation; this document does not claim these capabilities are already implemented.  
**Repository baseline:** `main` at `2eea773458187869d8ab059c697f0acf834b03b7` (2026-12-31).  
**Runtime to preserve:** Cloudflare Worker `smart-agent`, D1 `smart-db`, root module graph.

## 1. Product principle

Zmili's differentiator is coordinated work by specialized agents under one accountable orchestration layer, with scoped shared knowledge, explicit permissions, and an inspectable execution record. More agents alone are not the product.

Build on the existing Agent Core, Agent Runtime, D1 records, per-user tool grants, approval lifecycle, cancellation, and audit events. Do not replace stable modules or introduce a second agent runtime. Extend their contracts incrementally and keep the current single-agent path working throughout rollout.

## 2. Command Center

### Primary information architecture

1. **Overview**
   - Active, waiting-for-approval, completed, failed, and cancelled runs.
   - Work queue, recent activity, health indicators, and usage/limit summaries.
   - Clear separation between personal tasks and workspace-shared tasks.

2. **Tasks**
   - Create a task, see its goal, owner, status, priority, deadline, and linked artifacts.
   - Timeline of planner decisions, agent assignments, tool calls, approvals, retries, and verification.
   - Pause/cancel/resume only when the backend state machine supports that action.

3. **Agents**
   - Agent catalogue with role, purpose, allowed tools, granted scopes, status, current task, and last activity.
   - Agent detail shows its task assignments, outputs, evidence, and audit trail.
   - Agents are logical identities/roles, not separate privileged users.

4. **Collaboration**
   - Task decomposition into bounded subtasks with explicit dependencies.
   - Assignment board: coordinator, specialist, reviewer/verifier.
   - Handoffs carry only the minimum task context and approved artifacts.
   - Conflicts and failed verification return to the coordinator; no silent overwrite of another agent's result.

5. **Shared Memory**
   - Personal memory remains private by default.
   - Workspace memory is opt-in, workspace-scoped, typed, attributable, and versioned.
   - Each item shows source, author/agent, timestamp, sensitivity, visibility, retention, and allowed readers/writers.
   - Search results respect the requesting user's workspace membership and item-level ACLs.
   - Promotion from personal memory to shared memory requires an explicit user action or policy-approved workflow.

6. **Approvals**
   - Queue grouped by risk, requested action, target, requester, and expiry.
   - Approval preview displays the exact canonical action payload, requested scopes, and consequences.
   - Approve/deny is single-use and bound to the payload hash; changed payload means new approval.

7. **Audit & Activity**
   - Filter by user, workspace, task, agent, tool, event type, risk, and time.
   - Append-only event timeline with redacted details and correlation IDs.
   - Export is permission-gated and must preserve redaction.

8. **Settings & Trust**
   - Workspace membership and roles.
   - Agent-to-tool grants and scopes.
   - Connector status/revocation, retention, external data policy, and emergency pause.
   - Security events and session management.

### Core interaction model

- Every task has one accountable human owner and one coordinator agent.
- Specialist agents receive bounded subtasks; they cannot expand their own scopes.
- The coordinator can delegate only capabilities already authorized for the owner and workspace.
- The verifier checks deliverables against acceptance criteria before the task is marked complete.
- High-impact actions pause for human approval; read-only work may proceed within existing grants.
- The UI must show what is running, what data is shared, what action is waiting, and what changed.

## 3. Agent collaboration model

### Roles

- **Coordinator:** interprets the goal, creates a plan, assigns subtasks, tracks dependencies, and assembles the final result.
- **Researcher:** retrieves sources and evidence; outputs citations and freshness metadata.
- **Builder:** proposes code/configuration changes on an isolated branch; cannot deploy or merge without approval.
- **Reviewer:** checks correctness, security, tests, and acceptance criteria; cannot approve its own high-risk action.
- **Verifier:** evaluates final output against explicit criteria and records pass/fail evidence.

Roles are policy profiles over the same trusted runtime, not autonomous security principals. Each invocation carries the authenticated user, workspace, run, agent role, and delegated capability context.

### Collaboration lifecycle

`task.created -> plan.proposed -> plan.validated -> subtasks.queued -> agent.running -> handoff.recorded -> verification.pending -> completed | needs_revision | blocked`

- Persist each transition and its actor.
- Use bounded concurrency and per-workspace/user budgets.
- Make retries explicit and idempotent where possible.
- Preserve cancellation and deadlines across delegated work.
- Treat all agent outputs, retrieved content, and tool results as untrusted input.
- A failed or missing specialist must not silently be reported as success.

### Handoff envelope

Each handoff contains: task/run ID, parent step ID, assigned role, bounded objective, acceptance criteria, allowed tool names/scopes, context references, deadline, output schema, and correlation ID. Do not copy all conversation history by default. The receiver fetches only authorized referenced context.

## 4. Shared memory and data boundaries

Do not create one global memory pool shared by all users.

Initial memory classes:
- **Personal:** readable/writable only by the owning user.
- **Workspace shared:** readable by workspace members with the appropriate role; writes are separately scoped.
- **Task context:** visible only to authorized participants in that task.
- **Agent working context:** temporary, run-scoped, expires with configured retention.
- **Restricted:** secrets, credentials, tokens, and sensitive authentication material; never stored in ordinary memory.

Every memory item should have owner/workspace, visibility, type, source/provenance, sensitivity label, created/updated timestamps, version, retention/deletion status, and access policy. Keep large artifacts outside D1 with scoped references; D1 stores metadata and ACLs.

Migration rule: preserve current per-user `memories(uid,...)` semantics. Introduce workspace memory in a separate additive schema/API slice. Never reinterpret existing personal notes as shared data.

## 5. Trust & Security control plane

### Identity and authorization

- Human identity comes only from the validated server-side session; never trust client-supplied user IDs.
- Workspace membership and roles are checked server-side on every read and write.
- Agent role does not grant permissions. Effective access is the intersection of human grants, workspace policy, task delegation, and tool scope.
- Default deny. A missing, expired, revoked, or ambiguous grant denies execution.
- Agents cannot grant permissions, change their role, or approve their own sensitive actions.

### Risk tiers

| Tier | Examples | Policy |
|---|---|---|
| R0 Read-only | Search permitted notes, inspect public metadata | Run under explicit narrow read scope; audit |
| R1 Reversible internal write | Create task, save approved workspace note | Scope check; confirmation may be policy-configured |
| R2 External or consequential write | Create PR, send message, modify external records | Exact payload-bound human approval |
| R3 Destructive / privileged | Delete data, change permissions, deploy, DNS or billing | Step-up confirmation, explicit target+payload approval, strong audit; consider dual control |

No action may be upgraded to a lower risk tier by an agent or by model output.

### Approval contract

Approval binds: approver user ID, workspace, run/step, tool and version, exact target, canonical payload hash, requested scopes, risk tier, expiry, and one-time state transition. Any change to target, payload, scope, or material precondition invalidates the approval. Replays and concurrent decisions must be rejected atomically.

### Audit contract

Record actor type (human/agent/system), actor ID/role, user and workspace, run/step, tool/version, action, risk, authorization decision/reason, approval reference, payload hash, timestamps, outcome, and correlation ID. Store redacted summaries, not secrets or full sensitive payloads. Audit events are append-only to application APIs; retention and export are policy-controlled.

### Emergency controls

- Pause all agent execution per user/workspace and globally.
- Revoke a connector or agent capability immediately.
- Cancel active runs and prevent new side effects.
- Keep read-only audit access available to authorized owners.
- Record who activated the control and why.

## 6. Data model evolution — additive only

Reuse current tables: `agent_runs`, `agent_steps`, `tool_registry`, `tool_grants`, `agent_approvals`, and `audit_events`.

Add only when the corresponding implementation slice is ready:
- `workspaces` and `workspace_members`
- `agent_profiles` (role/configuration; no secrets)
- `run_assignments` and `task_dependencies`
- `memory_items` and `memory_acl` (keep legacy personal memory untouched until a tested migration exists)
- `capability_delegations` (bounded, expiring, revocable delegation)
- `security_events` only if existing audit event types cannot adequately represent them.

Use additive migrations, indexes for tenant/workspace access patterns, and rollback-compatible reads. D1 is SQLite; tenant isolation is enforced in application queries, not native PostgreSQL RLS.

## 7. API surface proposal

All routes require authenticated sessions and server-side tenant resolution:
- `GET/POST /api/workspaces`
- `GET/POST /api/workspaces/:id/members`
- `GET /api/command-center/overview`
- `GET/POST /api/agent-tasks`
- `GET /api/agent-tasks/:id`
- `POST /api/agent-tasks/:id/cancel`
- `GET /api/agents` and `GET /api/agents/:id`
- `GET/POST /api/workspaces/:id/memory`
- `GET /api/approvals` and `POST /api/approvals/:id/decision`
- `GET /api/audit-events`
- `POST /api/security/pause` and `POST /api/security/revoke`

These are proposed contracts, not routes claimed to exist. Before implementation, align names and response shapes with the existing route conventions in `worker.js`.

## 8. Delivery slices and acceptance gates

### Slice A — Read-only Command Center (first)
- Reuse existing run/step/approval/tool-grant read APIs.
- Add a responsive Arabic RTL dashboard for overview, task timeline, agents (initially logical roles), approvals, and audit events.
- No new agent execution privileges and no shared-memory writes.
- Acceptance: owner-scoped data, empty/loading/error states, accessible controls, no cross-user leakage, existing tests pass.

### Slice B — Trust & Security controls
- Surface existing grants, approval states, cancellation, and audit history in one place.
- Add explicit risk labels and exact payload preview.
- Add workspace/user pause and capability revocation only after server-side endpoints and negative tests exist.
- Acceptance: unauthorized user cannot view/revoke another user's grant or approval; expired/replayed approvals fail.

### Slice C — Workspace and shared memory
- Add workspace membership and roles.
- Add workspace memory as a separate store with item-level ACLs and provenance.
- Provide explicit personal-to-workspace promotion and deletion/retention controls.
- Acceptance: two workspaces and two users prove no cross-tenant reads/writes; personal notes remain private.

### Slice D — Coordinated agents
- Add coordinator and bounded specialist roles.
- Persist task assignments, dependencies, handoffs, and verification events.
- Start sequentially; add concurrency only after idempotency, budgets, cancellation, and recovery tests.
- Acceptance: one task can be decomposed, handed off, independently verified, cancelled, and resumed without duplicate side effects.

### Slice E — Production hardening
- Threat model, prompt-injection tests, role/scope escalation tests, audit integrity review, rate limits, observability, rollback, and authenticated production acceptance.

## 9. Non-goals and compatibility constraints

- No rewrite of `agent-core.js` or `agent-runtime.js` as a prerequisite.
- No global shared memory.
- No agent-created or self-approved permissions.
- No unrestricted parallel agents or autonomous production deployment.
- No new database platform or queue system until measurements prove D1/request lifecycle insufficient.
- Preserve the current single-agent web and Telegram flows during rollout.
- Do not expose speculative API routes as implemented features.

## 10. Immediate next engineering task

Implement Slice A as a read-only surface on top of existing run/step/approval/tool-grant data. First inspect the current `worker.js` routes and UI composition, map existing endpoints, then add a small Command Center page and tests. Do not add new D1 tables or migrations in Slice A. Keep Trust & Security as a clearly labeled control surface that initially reports existing controls rather than implying missing controls exist.
