<!-- METADATA: {"source_path": "tests/agent-memory-isolation.test.mjs", "source_sha": "fff3d65e5abe27d17d09c4fabcc08add87e67a9f", "extraction_quality": "structural", "model": "gpt-5-mini", "generated_at": "2026-12-30T23:10:13Z", "doc_type": "file"} -->
<details>
<summary>Documentation Metadata (click to expand)</summary>

```json
{
  "doc_type": "file_overview",
  "file_path": "tests/agent-memory-isolation.test.mjs",
  "source_hash": "39b2bd76182bdbe6bc7c8de9d69959537a56c145f0cb7d672ea215da7ec3fb42",
  "last_updated": "2026-12-30T23:10:13.506270+00:00",
  "git_sha": "fff3d65e5abe27d17d09c4fabcc08add87e67a9f",
  "tokens_used": 2657,
  "complexity_score": 1,
  "estimated_review_time_minutes": 5,
  "external_dependencies": [
    "node:test",
    "node:assert/strict"
  ]
}
```

</details>

[Documentation Home](../README.md) > [tests](./README.md) > **agent-memory-isolation.test.mjs**

---

# agent-memory-isolation.test.mjs

> **File:** `tests/agent-memory-isolation.test.mjs`

![Complexity: Low](https://img.shields.io/badge/Complexity-Low-green) ![Review Time: 5min](https://img.shields.io/badge/Review_Time-5min-blue)

## 📑 Table of Contents


- [Overview](#overview)
- [Dependencies](#dependencies)
- [Architecture Notes](#architecture-notes)
- [What This File Does](#what-this-file-does)
- [Functions and Classes](#functions-and-classes)

---

## Overview

This test file provides utilities used in tests that simulate an agent interacting with a lightweight in-memory mock database and running a shared agent scenario. It defines makeDb, which creates a small mock database object that records executed calls and exposes a prepare(...) method returning a statement-like object with bind(...), run(), first(), and all() methods. It also defines an async helper searchAs that runs a shared agent simulation for a given DB and userId: it calls runSharedAgent with a single Arabic user message and a custom ask handler that first simulates a memory.search tool call and then captures the subsequent invocation to examine behavior.

## Dependencies

### External Dependencies

| Module | Usage |
| --- | --- |
| `node:test` | import test from "node:test"; |
| `node:assert/strict` | import assert from "node:assert/strict"; |

### Internal Dependencies

| Module | Usage |
| --- | --- |
| `../agent-runtime.js` | import { runSharedAgent } from "../agent-runtime.js"; |

## 📁 Directory

This file is part of the **tests** directory. View the [directory index](./README.md) to see all files in this module.

## Architecture Notes

- Defines an async test helper (searchAs) to drive asynchronous agent interactions.
- Uses a mock object pattern for the database with statement-like return values.
- Integrates with a shared agent runner (runSharedAgent) to exercise agent behavior in tests.

## What This File Does

- Provide a lightweight in-memory mock database implementation that records executed statements and exposes a prepare(...) method returning a statement-like API (bind, run, first, all).
- Run a shared agent simulation for a given database and userId, sending a single Arabic user message and exercising a custom ask handler.
- Simulate a tool call for memory.search on the first handler invocation and capture the subsequent invocation for inspection within tests.


---

## Functions and Classes


### makeDb

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function makeDb(memories, grants)
```

#### Description

Creates a lightweight in-memory mock database object for tests that records executed calls and provides a prepare(...) method returning a statement-like object.

The returned statement object supports bind(...), run(), first(), and all() and simulates query responses based on the provided memories and grants arrays (including specific handling for queries that check cancel_requested, tool enabled, tool grants, memory counts, and searching memories).


Returns an object with a calls array that collects recorded calls and a prepare(sql) function which returns a statement object implementing bind, run, first, and all with the simulated behaviors described.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `memories` | `Unknown` | ✅ | — |
| `grants` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### searchAs

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async function searchAs(DB, userId)
```

#### Description

Runs a shared agent simulation for a given DB and userId: it invokes runSharedAgent with a single Arabic user message and a custom ask handler that first simulates a tool call for memory.search and on the subsequent invocation captures the system message from the agent messages.

After the agent completes, it asserts completion and returns the captured system message content.


Returns the captured system message string (observedSystem) that was recorded from messages[0].content during the second ask invocation.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `DB` | `Unknown` | ✅ | — |
| `userId` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



---

## Navigation

**↑ Parent Directory:** [Go up](./README.md)

---

*This documentation was automatically generated by AI ([Woden DocBot](https://github.com/marketplace/ai-document-creator)) and may contain errors. It is the responsibility of the user to validate the accuracy and completeness of this documentation.*
