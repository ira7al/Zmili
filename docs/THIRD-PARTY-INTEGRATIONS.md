# ZMILI Third-Party Integration Roadmap

**Status:** architecture and vendor discovery; no third-party account has been connected by this document.  
**Updated:** 2027-01-01  
**Target:** Cloudflare Workers + D1, GitHub OAuth, multi-user ZMILI.

## 1. Product decision

ZMILI is a public, multi-user application. Every visitor may load public pages and begin GitHub sign-in. Private data and actions remain authenticated and scoped to the signed-in ZMILI user.

Cloudflare Access must not be the end-user identity layer for the application. The production Worker Access application is configured with an application-scoped public bypass; the Worker continues to enforce GitHub sessions and route-level authorization. Do not change the reusable owner-only Access policy because it is also used by other Cloudflare applications.

## 2. Integration principles

1. **One ZMILI identity per user:** use the authenticated session UID as the only source of tenant identity. Never accept a caller-supplied ZMILI user ID for a privileged operation.
2. **Per-user OAuth:** each user authorizes their own third-party account. Do not share the project owner's OAuth tokens with other users.
3. **Credentials stay server-side:** never send provider tokens, API keys, refresh tokens, or private keys to the model or browser.
4. **Least privilege:** expose only selected actions and scopes. Separate read, write, admin, and deployment capabilities.
5. **Approval gates:** require explicit user approval for sending messages, changing records, creating/deleting resources, publishing, deployments, DNS, billing, and other consequential writes.
6. **Tenant isolation:** every connection, tool grant, run, approval, artifact, and audit event must be scoped to the authenticated UID. Reject cross-user connection IDs.
7. **Audit and idempotency:** record provider, action, user, run, approval, idempotency key, result status, and a redacted summary. Do not log credentials or full sensitive payloads.
8. **Provider failure isolation:** timeouts, retries, rate limits, and vendor outages must not break the core chat or leak data across tenants.

## 3. Recommended integration layers

### A. Unified per-user connector gateway — first implementation

**Open Connector** is the leading candidate for the shared connector layer. Its documented model includes project-scoped API keys, per-user connected accounts, hosted OAuth connect links, encrypted credential storage, token refresh, typed tool execution, and an audit journal. ZMILI should pass its own authenticated UID as Open Connector's `userId`; the model should receive tool metadata and results, never the underlying OAuth credential.

Official documentation:
- https://openconnector.dev/docs
- https://openconnector.dev/docs/core-concepts/projects-and-keys
- https://openconnector.dev/docs/core-concepts/auth-configs-and-connections
- https://openconnector.dev/docs/agents/connected-accounts
- https://openconnector.dev/docs/agents/tool-calls

**Security note:** an Open Connector Project Key can execute actions for connections in that project. Keep it in a Cloudflare Worker secret, never expose it to the browser or model, and enforce the authenticated UID-to-connection mapping in ZMILI before every call. Use separate projects/keys for production and staging and narrow caller permissions.

**Activation requirements:** create an Open Connector project; configure provider Auth Configs using ZMILI-owned OAuth applications; store the Project Key and Auth Config identifiers as Cloudflare secrets/variables; implement authenticated connect, list, revoke, tool-discovery, and execute routes; add cross-tenant tests. No credentials are committed to Git.

### B. Workflow automation backends

These are complementary automation backends, not replacements for ZMILI's user/session/permission model.

| Provider | Intended ZMILI role | Integration approach | Important boundary |
|---|---|---|---|
| Zapier MCP / SDK | Broad SaaS actions and event-driven automations | Streamable HTTP MCP or SDK, user-authorized connection | Keep action allowlists, workspace permissions, and approval gates in force |
| Make MCP | Run and manage user-selected Make scenarios | OAuth to `https://mcp.make.com`, Streamable HTTP MCP | Limit tools/scenarios by scopes or toolboxes; management features vary by plan |
| n8n | Self-hosted workflow execution and webhooks | Per-tenant webhook/API credentials or a secured MCP endpoint | Isolate workflow credentials and executions by ZMILI UID |
| LiveContext / Visor | Evaluate as optional workflow or developer automation tools | API/HTTP integration only after security and API verification | ToolMatch partial match; not yet approved for production |
| Tines / Lindy / Runbear | Optional managed automation/agent services | Only through documented APIs and per-user authorization | Do not duplicate core agent orchestration without a concrete use case |

Official documentation:
- Zapier MCP: https://docs.zapier.com/mcp/home
- Zapier SDK: https://zapier.com/sdk
- Make MCP: https://developers.make.com/mcp-server
- AgentConnect self-hosting: https://www.agentconnect.md/docs/self-hosting

Zapier documents OAuth handling, dynamic tool discovery, rate limiting, workspace permissions, and audit history. Make documents OAuth-based Streamable HTTP MCP, scoped tools, and scenario execution. Both are suitable as optional providers after ZMILI implements the same per-user grant and approval checks.

### C. Agent and durable-workflow runtimes

| Provider | Intended role | Deployment boundary |
|---|---|---|
| Trigger.dev | Durable background tasks, retries, waits, scheduled work, human approvals, and agent runs | Hosted Trigger.dev or separately self-hosted infrastructure; Worker triggers tasks and reads results |
| AgentConnect | Isolated external coding/agent runtimes, workspaces, and specialist agents | Separate Docker/Kubernetes daemon/control plane; not a Cloudflare Worker library |
| Dify | Visual agent/RAG workflows and model-backed apps | Separate service/API; use only for bounded, delegated workflows |
| Temporal | Durable workflow orchestration where long-lived stateful execution is required | Separate Temporal service/cluster; avoid duplicating Cloudflare Workflows without a clear need |
| LangGraph-GUI / AutoMate / heypi | Research candidates for specialist agent runtimes | Prototype only; verify API, tenancy, and operations before production |

Trigger.dev's official docs describe durable TypeScript tasks, queues, retries, human-in-the-loop approvals, webhooks, and self-hosting: https://trigger.dev/docs/introduction. AgentConnect documents Docker Compose and Kubernetes deployments with agent daemons and isolated workspaces: https://www.agentconnect.md/docs/self-hosting.

### D. Model gateway and vector search

| Provider | Intended role | Gate before activation |
|---|---|---|
| SRouter / AI Cost Board / Shepherd Model Gateway | Optional model routing, usage, and cost visibility | Verify API compatibility, data retention, region, tenant attribution, and pricing |
| Qdrant | External vector search for larger semantic-memory workloads | Prove per-user filters, backup/restore, deletion, and data-region requirements |
| Pinecone Nexus | Managed knowledge and retrieval option | Verify hosting model, API, isolation, and cost before choosing it |

Do not add a vector database merely because it is available. First benchmark D1 and Cloudflare Vectorize against actual ZMILI memory/search workloads. If Qdrant or Pinecone is selected, every query must include a server-derived tenant filter.

## 4. ToolMatch discovery inventory

ToolMatch was queried across connector gateways, workflow/agent runtimes, browser/agent tools, and model/memory infrastructure. Relevant returned candidates included:

- **Connector / automation:** Open Connector, Zapier, Make, n8n, AgentConnect, Botpress, LiveContext, Visor, Tines.
- **Agent / workflow:** Dify, Trigger, Temporal, LangGraph-GUI, AutoMate, heypi, Lindy AI, Runbear, JAT, Autonomous Harness.
- **Model / memory:** SRouter, AI Cost Board, Shepherd Model Gateway, Pinecone Nexus, Qdrant.
- **Other discovery results:** Superpowers, cc-haha, Huginn, Buzz, Omnigent, BLACKBOX.AI, makesure, Plugin Management, and ToolMatch itself.

ToolMatch results are discovery leads, not proof that a product is installed, connected, secure for multi-tenancy, or compatible with the production Worker. Each candidate must pass API, OAuth, tenant-isolation, data-processing, cost, and operational review before activation.

## 5. Delivery sequence

1. **Public entry and identity:** keep public marketing/app shell reachable; validate anonymous requests are redirected to GitHub sign-in for private routes; verify owner-only routes remain owner-only.
2. **Open Connector foundation:** implement per-user connect/list/revoke and typed tool discovery/execution; add D1 connection metadata only if required, never store raw provider tokens in D1.
3. **MCP automation adapters:** add Zapier and Make as optional MCP providers with user-level OAuth, scoped tool lists, timeouts, and approvals.
4. **Self-hosted automation:** evaluate n8n and AgentConnect on a separate isolated service, not inside the Worker runtime.
5. **Durable jobs:** compare Trigger.dev with existing Cloudflare Workflows and adopt only where durable agent tasks materially improve reliability.
6. **Knowledge and model routing:** benchmark Qdrant/Pinecone and model gateways before adding operational dependencies.
7. **Release gates:** cross-tenant tests, anonymous/private-route tests, approval tests, secret-redaction tests, provider timeout/retry tests, and production smoke tests.

## 6. Current blockers and non-goals

- No Open Connector, Zapier, Make, n8n, AgentConnect, Trigger.dev, Dify, Qdrant, or other external vendor account has been connected to ZMILI by this document.
- Live integration requires the relevant vendor project, OAuth app/Auth Config, API key, and provider consent. Add credentials only through Cloudflare Secrets or the provider's hosted OAuth flow; never paste secrets into GitHub issues or chat.
- CRM Connector currently has a read-only Google Calendar AI Analyst agent in the connected account; it is not a general CRM or ZMILI connector. A target CRM system and its user authorization are needed before a CRM-specific agent can be configured.
- ToolMatch is a discovery service, not a runtime connector or an API proxy.
- Do not activate every candidate at once. Use the integration layers above so overlapping products remain optional backends rather than competing sources of truth.
