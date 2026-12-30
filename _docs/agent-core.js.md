<!-- METADATA: {"source_path": "agent-core.js", "source_sha": "2d7b28c598125dc3d92470e402fc372da986daeb", "extraction_quality": "structural", "model": "gpt-5-mini", "generated_at": "2026-12-30T21:51:09Z", "doc_type": "file"} -->
<details>
<summary>Documentation Metadata (click to expand)</summary>

```json
{
  "doc_type": "file_overview",
  "file_path": "agent-core.js",
  "source_hash": "f9c1e9f0443ce5d949a375ed50032b17aabe5b6267fe8b8ffb907997df5bef8e",
  "last_updated": "2026-12-30T21:51:09.097976+00:00",
  "git_sha": "2d7b28c598125dc3d92470e402fc372da986daeb",
  "tokens_used": 5832,
  "complexity_score": 2,
  "estimated_review_time_minutes": 12,
  "external_dependencies": []
}
```

</details>

[Documentation Home](README.md) > **agent-core.js**

---

# agent-core.js

> **File:** `agent-core.js`

![Complexity: Low](https://img.shields.io/badge/Complexity-Low-green) ![Review Time: 12min](https://img.shields.io/badge/Review_Time-12min-blue)

## 📑 Table of Contents


- [Overview](#overview)
- [Dependencies](#dependencies)
- [Architecture Notes](#architecture-notes)
- [What This File Does](#what-this-file-does)
- [Functions and Classes](#functions-and-classes)

---

## Overview

This module provides small, focused utilities and an asynchronous agent execution loop for handling text conversion, model-safe formatting, short audit summaries, abort detection, and lifecycle recording. Utility functions convert arbitrary values to trimmed strings, enforce a maximum model-safe character length, and produce brief summaries suitable for auditing or logging. A simple boolean helper detects an 'aborted' flag on objects using safe property access.

The module also contains two async functions that integrate persistence and model-driven interaction: a record function that timestamps and persists lifecycle events, and runAgentLoop, a provider- and storage-neutral agent loop that repeatedly requests actions from a model, validates and authorizes tool calls, records events through a provided persist callback, and returns a final answer. These pieces together support controlled, auditable execution of agent interactions with models and tools.

## Dependencies

No dependencies identified.

## 📁 Directory

This file is at the root of the repository. View the [directory index](./README.md) to see all files in this module.

## Architecture Notes

- Provides both synchronous utilities and asynchronous control flow functions.
- Uses character-limiting/truncation consistently to keep outputs bounded for model usage and auditing.
- Implements safe property access and type-aware handling (e.g., optional chaining and JSON.stringify fallbacks).
- Records events and interactions through a pluggable persist callback to remain storage- and provider-neutral.

## What This File Does

- Convert values to strings with an optional character limit using asText.
- Enforce model safety and maximum character lengths for values via modelSafe.
- Generate concise audit summaries of inputs with auditSummary.
- Detect aborted states in objects using isAbort.
- Persist lifecycle events with record and orchestrate a model-driven execution flow with runAgentLoop.


---

## Functions and Classes


### asText

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function asText(value, limit = 1000)
```

#### Description

Converts the given value to a string (treating null/undefined as an empty string) and returns its first up to limit characters.

The default limit is 1000 characters.


Returns a string containing String(value ?? "") truncated to at most the specified limit characters.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `value` | `Unknown` | ✅ | — |
| `limit` = `1000` | `Unknown` | ❌ | — |

#### Complexity

Not analyzed

---



### modelSafe

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function modelSafe(value)
```

#### Description

This function takes an input value and ensures it is safe for use with a model by enforcing a maximum character length.

If the value is a string it returns the string truncated to MAX_MODEL_RESULT_CHARS; otherwise it attempts to JSON.stringify the value and, depending on length or serializability, returns the original value, a truncated preview object, or an unavailable-reason object.


Returns either the original value (if non-string and JSON string is within the limit), a truncated string (for string inputs), an object with truncated:true and a preview field when the JSON-encoded value exceeds the limit, or an object with unavailable:true and a reason when the value cannot be JSON-stringified.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `value` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### auditSummary

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function auditSummary(value)
```

#### Description

Takes an input and produces a short textual summary of it: if the input is undefined it returns null; if it's a string it returns the first 500 characters; otherwise it attempts to JSON-stringify the value and return the first 500 characters of that string, falling back to the literal "[non-serializable]" if stringification throws.

Returns null for undefined input, a string of up to 500 characters for string inputs or the JSON-stringified form of other values (truncated to 500 chars), or the exact string "[non-serializable]" if JSON.stringify throws.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `value` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### isAbort

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function isAbort(signal)
```

#### Description

Returns a boolean indicating whether the provided object has a truthy 'aborted' property by safely accessing that property with optional chaining and coercing the result to a Boolean.

A boolean: true if signal?.aborted is truthy, otherwise false.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `signal` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### record

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async function record(persist, runId, type, details = {})
```

#### Description

Calls the provided persist function with an object that includes the given runId and type, a timestamp (at) set to the current time, and any additional properties from the details object.

It awaits the persist call before returning.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `persist` | `Unknown` | ✅ | — |
| `runId` | `Unknown` | ✅ | — |
| `type` | `Unknown` | ✅ | — |
| `details` = `{}` | `Unknown` | ❌ | — |

#### Complexity

Not analyzed

---



### runAgentLoop

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async function runAgentLoop(options = {})
```

#### Description

Implements a provider- and storage-neutral agent execution loop that repeatedly asks a provided model for actions, validates and authorizes any tool calls, records lifecycle events via a persist callback, and finishes with a final answer, an approval wait, a block, cancellation, or failure.

It enforces input validation for tools, limits steps and retries, and records run lifecycle events.


The single options object must include runId, userId and a non-empty goal; model must be an async function producing either final answers or tool_call proposals, and tools is an array of tool descriptors (each with a unique name and execute function). Optional callbacks include authorize (for permission checks) and persist (for durable event recording); signal, maxSteps and maxRetries control loop behavior.

Resolves to an object describing the run result (including runId, status, number of steps and any extra metadata recorded at finish).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `options` = `{}` | `Unknown` | ❌ | — |

#### Complexity

Not analyzed

---



### finish

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async function finish(status, extra = {})
```

#### Description

Asynchronously records a "run.finished" event using the provided status and any additional metadata, then returns an object summarizing the finished run including its runId, status, number of steps (from history.length), and any extra fields.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `status` | `Unknown` | ✅ | — |
| `extra` = `{}` | `Unknown` | ❌ | — |

#### Complexity

Not analyzed

---



---

## Navigation

**↑ Parent Directory:** [Go up](./README.md)

---

*This documentation was automatically generated by AI ([Woden DocBot](https://github.com/marketplace/ai-document-creator)) and may contain errors. It is the responsibility of the user to validate the accuracy and completeness of this documentation.*
