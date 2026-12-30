# Zmili multi-provider AI router

## Privacy and zero-budget defaults

The router is **off by default**. Missing configuration means `AI_ROUTER_MODE=mock` and `AI_DATA_POLICY=deny`; prompts are not sent to OpenAI, Anthropic, Hugging Face, or Workers AI. The mock response is intentionally explicit so a user can distinguish test mode from a real model response. The same privacy gate also blocks the external `/web`, `/docs`, and `/wiki` tools unless `AI_DATA_POLICY=allow_external` is explicitly enabled.

Live inference requires both independent switches:
- `AI_ROUTER_MODE=live`
- `AI_DATA_POLICY=allow_external`

This is an explicit deployment-time opt-in. Do not set either switch in source control. For private or regulated information, verify each provider's data-processing terms, retention controls, region, and account settings before enabling it. This router does not claim end-to-end private processing once a third-party provider is enabled.

## Architecture

```text
Browser / Telegram
       |
       v
Zmili Worker -- authentication + daily quota
       |
       v
AI Router -- privacy gate -- provider order
       |          |
       |          +-- mock (default, no network)
       +-- Cloudflare Workers AI
       +-- OpenAI Responses API
       +-- Anthropic Messages API
       +-- Hugging Face Inference Providers
```

The normalized adapter result is `{ response, provider, usage, task }`. A deterministic task classifier selects a default provider order: coding/reasoning prefers OpenAI then Anthropic; long-context synthesis prefers Anthropic then OpenAI; classification/extraction prefers Hugging Face; general chat prefers Cloudflare Workers AI. `AI_PRIMARY_PROVIDER` prepends a preferred provider, while `AI_PROVIDER_ORDER` fully overrides the order. The router sends the same bounded message list to one provider at a time, tries the configured order, retries transient HTTP failures once, and falls back to the next configured provider. Logs contain only provider and status metadata, never prompts or keys.

## Configuration

Set non-secret values in the Worker environment and credentials as Cloudflare Worker secrets. Do not paste keys into chat, Git, a browser, D1, or logs.

| Name | Type | Purpose |
|---|---|---|
| `AI_ROUTER_MODE` | variable | `mock` (default) or `live` |
| `AI_DATA_POLICY` | variable | `deny` (default) or `allow_external` |
| `AI_PRIMARY_PROVIDER` | variable | First choice: `cloudflare`, `openai`, `anthropic`, `huggingface` |
| `AI_PROVIDER_ORDER` | variable | Optional comma-separated fallback order |
| `CF_AI_MODEL` | variable | Optional Workers AI model; existing model is the default |
| `OPENAI_MODEL` | variable | Explicit model identifier |
| `OPENAI_API_KEY` | secret | OpenAI API key |
| `ANTHROPIC_MODEL` | variable | Explicit Claude model identifier |
| `ANTHROPIC_API_KEY` | secret | Anthropic API key |
| `HF_MODEL` | variable | Hugging Face model ID including provider suffix when pinning a provider |
| `HF_TOKEN` | secret | Hugging Face token with inference permission |

Example secret commands (run only when you have chosen to enable a paid provider):
```sh
npx wrangler secret put OPENAI_API_KEY
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler secret put HF_TOKEN
```

No keys or live provider settings are created by this change. With the current zero budget, leave the router in its defaults.

## Provider responsibilities

- **Cloudflare Workers AI:** low-cost/simple tasks where the account allowance and data policy permit it.
- **OpenAI:** complex planning, structured output, coding and tool orchestration. Uses the Responses API.
- **Claude:** long-context synthesis, careful writing and code review. Uses the Messages API.
- **Hugging Face:** open-weight/specialized models, classification, embeddings and tasks whose selected model/provider supports the required interface.

These are routing heuristics, not claims that one provider always outperforms another. Select exact model IDs after checking current provider availability, data policy and price.


## Model selection and cost reference (checked 2026-12-30)

The Worker does not hardcode model IDs: set the model IDs you have actually enabled in each provider account. These are starting profiles, not guaranteed quality rankings.

| Workload | Suggested profile | Notes |
|---|---|---|
| Fast/simple chat | Cloudflare Workers AI or OpenAI `gpt-6-luna` | Use the Cloudflare model only after checking the account allowance and data terms. |
| Coding and structured reasoning | OpenAI `gpt-6.1-terra` | Escalate to `gpt-6.3-astra` only when evals justify the extra cost. |
| Long-context synthesis and code review | Claude Sonnet 5.6 (`claude-sonnet-5-6`) | Escalate to Opus 5.6 for difficult long-running agentic work. |
| High-volume extraction/classification | Claude Haiku 5.5 or a task-matched Hugging Face model | HF pricing depends on the model and serving provider; check the model's provider table before use. |

Published base prices per 1M tokens (USD, standard input/output; verify again before enabling billing):

| Model | Input | Output |
|---|---:|---:|
| OpenAI `gpt-6-luna` | $0.10 | $0.50 |
| OpenAI `gpt-6.1-terra` | $1.00 | $5.00 |
| OpenAI `gpt-6.3-astra` | $8.00 | $40.00 |
| Claude Haiku 5.5 | from $0.10 | from $0.50 |
| Claude Sonnet 5.6 | $2.00 | $10.00 |
| Claude Opus 5.6 | $4.00 | $20.00 |

Hugging Face Inference Providers pass through the selected provider's price with no HF markup; there is no single universal per-token rate. A Free HF account should not be treated as unlimited free production inference. These rates are references only and do not activate providers. With the current zero budget, keep the router in mock mode.

## MCP vs direct tool use

Use direct tool calls for a small, fixed set of application-owned actions with strict schemas and narrow permissions. Use MCP when tools are supplied by independent servers, need discovery, or must be portable across clients. Treat all tool output as untrusted data; validate arguments, authorize every action server-side, and require human approval for writes with meaningful side effects. The existing `/web`, `/docs`, and `/wiki` commands remain user-invoked external tools, separate from model provider routing; all are blocked unless the same explicit privacy opt-in is enabled.

## Reliability and cost controls

- Existing Zmili authentication and daily quotas remain in front of chat.
- Each provider request has a 45-second timeout; transient 429/5xx/network errors get one short retry, then fallback.
- Provider errors are redacted; prompts and credentials are never written to logs.
- Output tokens are bounded by the existing chat limit.
- Mock mode is the only mode guaranteed to make no inference request. Live mode can incur provider charges.
- Usage is normalized when the provider returns token usage. Billing totals still need provider-side reconciliation.

## Tests

Run:
```sh
node --check worker.js
node --check ai-router.js
node --test tests/ai-router.test.mjs
```

The tests use mocked fetch responses and fake credentials; they do not contact any AI provider.
