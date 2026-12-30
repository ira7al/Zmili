<!-- METADATA: {"source_path": "ai-router.js", "source_sha": "6716f4e247da63f894d56959257617cf60f2b120", "extraction_quality": "structural", "model": "gpt-5-mini", "generated_at": "2026-12-30T21:45:47Z", "doc_type": "file"} -->
<details>
<summary>Documentation Metadata (click to expand)</summary>

```json
{
  "doc_type": "file_overview",
  "file_path": "ai-router.js",
  "source_hash": "91757df08aba9965d042d5651f7df377b4bf0546ce95a8199aa839eb02c6ce62",
  "last_updated": "2026-12-30T21:45:47.546073+00:00",
  "git_sha": "6716f4e247da63f894d56959257617cf60f2b120",
  "tokens_used": 9568,
  "complexity_score": 3,
  "estimated_review_time_minutes": 11,
  "external_dependencies": []
}
```

</details>

[Documentation Home](README.md) > **ai-router.js**

---

# ai-router.js

> **File:** `ai-router.js`

![Complexity: Low](https://img.shields.io/badge/Complexity-Low-green) ![Review Time: 11min](https://img.shields.io/badge/Review_Time-11min-blue)

## 📑 Table of Contents


- [Overview](#overview)
- [Dependencies](#dependencies)
- [Architecture Notes](#architecture-notes)
- [What This File Does](#what-this-file-does)
- [Functions and Classes](#functions-and-classes)

---

## Overview

This module implements helper routines and routing logic for making chat-style AI requests to multiple external providers and for interpreting their responses. It includes utilities for provider selection and validation (unique, configured), managing billing token counts (billableTokens, normalizedUsage), extracting text from provider responses (responseText), and returning a canned mock response (mockResult). The module also provides small general-purpose helpers such as delay and requestJSON (an async fetch with timeout and simple retry behavior), plus a classifier for deciding the task type of the latest user message (classifyTask).

At a higher level, the file exposes two async orchestration functions: callProvider, which knows how to construct provider-specific payloads, send requests to Cloudflare, OpenAI, Anthropic, and Hugging Face, and normalize usage; and ask, which applies AI status checks, provider allow-lists and priorities, and routing rules to decide whether and where to send an outgoing request (falling back to mock or unconfigured behavior when appropriate). Additional helpers read configuration from an environment object (getAIStatus), determine whether external tools may be used (canUseExternalTools), and fetch JSON with retry semantics (requestJSON).

## Dependencies

No dependencies identified.

## 📁 Directory

This file is at the root of the repository. View the [directory index](./README.md) to see all files in this module.

## Architecture Notes

- Implements multiple async functions for I/O operations (requestJSON, callProvider, ask).
- Provider-specific branching to handle different request/response schemas and usage normalization.
- Simple retry and timeout logic for network requests (requestJSON).
- Separation of concerns between configuration inspection (configured, getAIStatus), message classification (classifyTask), and request execution (callProvider, ask).

## What This File Does

- Filter and prioritize provider lists and check provider configuration via unique and configured.
- Classify incoming chat messages with classifyTask to inform routing and handling decisions.
- Perform provider-specific chat requests and normalize different provider response formats with callProvider and normalizedUsage.
- Provide robust network fetching with timeout and a single retry using requestJSON, and offer a simple delay utility.
- Decide routing and fallback behavior for chat requests with ask, including returning a canned result via mockResult when external calls are not performed.


---

## Functions and Classes


### unique

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function unique(items)
```

#### Description

Filters the input array to only those elements that appear in the PROVIDERS array and returns a new array with duplicate entries removed (keeps the first occurrence order).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `items` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### configured

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function configured(env, provider)
```

#### Description

Checks whether the given runtime environment object provides the required configuration for a specific provider.

It tests different providers ('cloudflare', 'openai', 'anthropic', 'huggingface') and returns true only if the expected environment properties for that provider are present and valid according to the implemented checks.


Returns a boolean: true when the environment contains the required keys (and in Cloudflare's case a callable env.AI.run) for the specified provider, otherwise false.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `provider` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### billableTokens

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function billableTokens(result, reserve)
```

#### Description

Given a result object and a fallback reserve number, the function returns a token count to bill.

It returns 0 if the result's provider is "mock" or "unconfigured", otherwise it attempts to use result.usage.total_tokens and falls back to the provided reserve when total_tokens is not a positive finite number.


Returns a number: 0 for mock/unconfigured providers; otherwise the numeric total_tokens from result.usage if it is a finite value greater than 0, or the reserve value if not.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `result` | `Unknown` | ✅ | — |
| `reserve` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### canUseExternalTools

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function canUseExternalTools(env = {})
```

#### Description

Checks the provided env object for an AI_DATA_POLICY property and returns true if that property is exactly the string "allow_external"; otherwise it returns false.

It performs a strict equality comparison on env.AI_DATA_POLICY against the literal "allow_external".

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` = `{}` | `Unknown` | ❌ | — |

#### Complexity

Not analyzed

---



### classifyTask

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function classifyTask(messages = [])
```

#### Description

Examines the most recent user message in the provided messages array (searching from the end), lowercases and truncates its content to 6000 characters, and uses a series of regular expressions to classify the message into one of several task categories.

It returns a categorical string based on which keyword pattern matches: coding, long_context, classification, reasoning, or general if no pattern matches.


Returns a string label indicating the detected task category: "coding", "long_context", "classification", "reasoning", or "general" when no pattern matches.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `messages` = `[]` | `Unknown` | ❌ | — |

#### Complexity

Not analyzed

---



### getAIStatus

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function getAIStatus(env = {})
```

#### Description

Reads AI-related configuration from the provided env object (using defaults when keys are absent) and returns an object summarizing the current AI router mode, privacy mode, whether data can be sent externally, and a list of providers with configuration status.

Returns an object with keys: mode (string), privacyMode (string), canSendData (boolean true only when mode is "live" and privacyMode is "allow_external"), and providers (array of {name, configured} objects derived from PROVIDERS and the configured(env, name) check).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` = `{}` | `Unknown` | ❌ | — |

#### Complexity

Not analyzed

---



### mockResult

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function mockResult()
```

#### Description

When called, this function returns a fixed mock result object containing a prewritten Arabic response string, a provider field set to "mock", and a usage field set to null.

It is a simple helper that supplies a canned response indicating safe-test mode is active and that no AI provider was contacted.


Returns a plain object with keys: response (Arabic message), provider ("mock"), and usage (null).

#### Complexity

Not analyzed

---



### delay

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function delay(ms)
```

#### Description

Creates and returns a Promise that resolves after a delay specified by the ms parameter by using setTimeout to trigger the resolve.

A Promise that resolves (with undefined) after ms milliseconds.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `ms` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### requestJSON

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async function requestJSON(provider, url, init)
```

#### Description

Attempts to fetch JSON from the given URL with a 45-second timeout, retrying once on transient errors (HTTP 429 or 5xx and some network errors).

It returns the parsed JSON when the HTTP response is ok, otherwise logs a provider failure and throws a generic 'provider_unavailable' error after exhausting retries.


When successful (response.ok), resolves to the parsed JSON body; on failure it throws an error ('provider_unavailable').

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `provider` | `Unknown` | ✅ | — |
| `url` | `Unknown` | ✅ | — |
| `init` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### normalizedUsage

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function normalizedUsage(usage)
```

#### Description

Takes a usage-like object and extracts numeric token counts for input, output, and total.

It accepts various possible property names (input_tokens or prompt_tokens, output_tokens or completion_tokens, and total_tokens) and returns an object with numeric input_tokens, output_tokens, and total_tokens, using 0 when values are missing or not finite; returns null if the argument is missing or not an object.


usage should be an object that may contain token count properties under different names (input_tokens or prompt_tokens, output_tokens or completion_tokens, total_tokens).

Returns an object with numeric input_tokens, output_tokens, and total_tokens (or null if the input was not an object).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `usage` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### responseText

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function responseText(data)
```

#### Description

Checks the provided data object for a top-level output_text string and returns it if present; otherwise iterates data.output items and their content parts, collecting part.text values for parts whose type is "output_text" and joining them with newline characters.

If no text is found, it returns an empty string.


Returns a string: either the top-level data.output_text, or the concatenation of matching part.text values separated by '\n', or an empty string if none are found.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `data` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### callProvider

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async function callProvider(env, provider, messages, max)
```

#### Description

Sends a chat-style request to one of several AI providers (Cloudflare, OpenAI, Anthropic, or Hugging Face) based on the provider argument, handles provider-specific request payloads and response extraction, and normalizes usage information.

It throws errors for empty provider responses or unknown providers.


Resolves to an object containing the extracted text response, the provider name, and normalized usage details (i.e., { response, provider, usage }).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `provider` | `Unknown` | ✅ | — |
| `messages` | `Unknown` | ✅ | — |
| `max` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### ask

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async function ask(env, messages, max = 2000)
```

#### Description

Attempts to route an AI chat request to a configured external provider based on current AI status, a classified task for the message set, and a provider priority/allow-list.

If the environment is not in live mode or external calls are disallowed it returns a mock result; otherwise it builds an ordered list of candidate providers, calls each configured provider in order until one succeeds, and throws if none are available.


env is the runtime environment/config used to determine status and configured providers; messages is the conversation or prompt list to classify and send; max is an optional token/length limit with a default of 2000.

Returns an object containing the provider response merged with a task field (or a localized error object when no providers are configured) or throws an Error("all_ai_providers_unavailable") if all candidates fail.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `messages` | `Unknown` | ✅ | — |
| `max` = `2000` | `Unknown` | ❌ | — |

#### Complexity

Not analyzed

---



---

## Navigation

**↑ Parent Directory:** [Go up](./README.md)

---

*This documentation was automatically generated by AI ([Woden DocBot](https://github.com/marketplace/ai-document-creator)) and may contain errors. It is the responsibility of the user to validate the accuracy and completeness of this documentation.*
