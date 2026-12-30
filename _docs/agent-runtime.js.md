<!-- METADATA: {"source_path": "agent-runtime.js", "source_sha": "50075ad4b962b8fdef4f8d0b410d61ef8386d6a7", "extraction_quality": "structural", "model": "gpt-5-mini", "generated_at": "2026-12-30T22:30:16Z", "doc_type": "file"} -->
<details>
<summary>Documentation Metadata (click to expand)</summary>

```json
{
  "doc_type": "file_overview",
  "file_path": "agent-runtime.js",
  "source_hash": "eeda15be9eea966d9682252db702fb405f7d0357ae8389334838ecced3749331",
  "last_updated": "2026-12-30T22:30:16.254162+00:00",
  "git_sha": "50075ad4b962b8fdef4f8d0b410d61ef8386d6a7",
  "tokens_used": 9996,
  "complexity_score": 3,
  "estimated_review_time_minutes": 6,
  "external_dependencies": []
}
```

</details>

[Documentation Home](README.md) > **agent-runtime.js**

---

# agent-runtime.js

> **File:** `agent-runtime.js`

![Complexity: Low](https://img.shields.io/badge/Complexity-Low-green) ![Review Time: 6min](https://img.shields.io/badge/Review_Time-6min-blue)

## 📑 Table of Contents


- [Overview](#overview)
- [Dependencies](#dependencies)
- [Architecture Notes](#architecture-notes)
- [What This File Does](#what-this-file-does)
- [Functions and Classes](#functions-and-classes)

---

## Overview

This module provides a collection of utility routines for initializing and managing long-running agent executions and their approvals, backed by a SQL database and some cryptographic utilities. It includes an initialization routine that applies a schema and seeds tool registry rows, a safe text-check helper, a SHA-256 hashing helper, helpers for interpreting database rows and approval state, and multiple async operations for running, deciding, cancelling, and listing agent runs and approvals.

The functions handle database initialization and queries, payload parsing and validation for proposed agent actions, and lifecycle operations for agent runs (creation, cancellation, approval/denial and listing). Several operations are asynchronous and interact with environment state (env.DB), external signals, and tool grant records; other utilities perform small, focused checks such as whether a tool is enabled or whether an approval is actionable.

## Dependencies

### Internal Dependencies

| Module | Usage |
| --- | --- |
| `./agent-core.js` | import { runAgentLoop } from "./agent-core.js"; |

## 📁 Directory

This file is at the root of the repository. View the [directory index](./README.md) to see all files in this module.

## Architecture Notes

- Extensive use of async functions for I/O and long-running operations.
- Direct SQL interaction via env.DB for schema application, seeding, querying and updating run/approval records.
- Input validation and parsing strategies, including trimming, code-fence stripping, and JSON.parse for proposal payloads.
- Use of the Web Crypto API for hashing and optional chaining/loose numeric coercion when inspecting database row fields.
- Use of AbortController and external signals to manage cancellation of running operations.

## What This File Does

- Apply a provided SQL schema to env.DB and seed tool_registry entries for memory.search and memory.save (init).
- Compute SHA-256 hashes of input strings using the Web Crypto API and return lowercase hex digests (hash).
- Validate short free-form notes against length and secret-pattern constraints (safeNote).
- Assess run and approval state, including whether a tool row is enabled and whether an approval is actionable (isToolEnabled, isApprovalActionable).
- Manage agent lifecycle operations: start shared agent runs, decide (approve/deny) approvals, cancel runs, and list runs and pending approvals (runSharedAgent, decideAgentApproval, cancelAgentRun, listAgentRuns, listAgentApprovals).


---

## Functions and Classes


### init

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async function init(env)
```

#### Description

Runs each SQL statement from the schema array against env.DB (preparing and executing each), then inserts two rows into the tool_registry table for 'memory.search' and 'memory.save' with risk, description, enabled=1 and updated_at set to the current time, using ON CONFLICT DO NOTHING to avoid duplicates.

env is an object providing a DB property with a prepare(sql).run() API; the function uses env.DB to execute SQL statements and perform the inserts.

An async function that returns a Promise which resolves once all schema statements and the two INSERT operations have completed.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### hash

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async function hash(s)
```

#### Description

Computes the SHA-256 hash of the provided input by encoding the string as UTF-8, computing the digest with the Web Crypto API, and converting the resulting bytes to a lowercase hexadecimal string.

Resolves to a lowercase hexadecimal string representation of the SHA-256 digest of the input string.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `s` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### safeNote

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function safeNote(s)
```

#### Description

Checks whether the input s is a non-empty string (after trimming), has a trimmed length of at most 300 characters, and does not match the regular expression SECRET.

All those conditions must be true for the function to return true.


Returns a boolean: true if s meets all the conditions (is a string, trimmed length between 1 and 300 inclusive, and does not match SECRET), otherwise false.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `s` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### isToolEnabled

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function isToolEnabled(row)
```

#### Description

Converts the row?.enabled value to a Number and returns true when that numeric value is exactly 1, otherwise returns false.

It uses optional chaining to safely handle a missing row or enabled property.


row is expected to be an object (or possibly undefined/null) that may have an enabled property; the function reads row?.enabled and converts it to a Number for comparison.

Returns a boolean: true if Number(row?.enabled) === 1, false otherwise.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `row` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### isApprovalActionable

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function isApprovalActionable({approvalStatus,runStatus,cancelRequested,expiresAt,now=Date.now()} = {})
```

#### Description

Checks whether an approval action is currently actionable by verifying four conditions: approvalStatus equals "pending", runStatus equals "waiting_approval", cancelRequested coerced to a number is zero, and expiresAt coerced to a number is greater than or equal to the provided now timestamp.

It returns true only if all four conditions are met and false otherwise.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `{approvalStatus,runStatus,cancelRequested,expiresAt,now=Date.now()}` = `{}` | `Unknown` | ❌ | — |

#### Complexity

Not analyzed

---



### parseAgentProposal

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function parseAgentProposal(value)
```

#### Description

Takes an input value, converts it to a trimmed string, strips surrounding ``` or ```json code fences, and attempts to JSON.parse the cleaned text.

If the parsed object has type "tool_call" with a string "tool" property or type "final" with a string "content" property it returns that object; otherwise it returns a fallback object with type "final" and content set to the original raw string truncated to 20,000 characters (or an Arabic fallback message if the truncated string is empty).


Returns either the parsed object when it matches the expected shapes ({type:'tool_call', tool:string} or {type:'final', content:string}) or a fallback {type:'final', content:...} object containing the original trimmed input (up to 20,000 chars) or a default Arabic message.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `value` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### runSharedAgent

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async function runSharedAgent({env,userId,channel="web",conversationId=null,messages=[],ask,max=1800,signal=null})
```

#### Description

Initializes and runs a shared agent execution for a given user: it validates required inputs, creates a new run record in the database, configures an AbortController tied to an optional external signal, registers/ensures tool grants, defines and exposes tool implementations (e.g.

memory.search and memory.save), and records audit events and step records to the database as the agent progresses. It also enforces basic input validation and run status updates (including handling cancellation and awaiting approval) while tracking token usage and run metadata.


env must provide a DB connection and is required; userId and ask are required (ask must be a function). Optional parameters include channel (defaults to "web"), conversationId, messages (array), max (timeout/limit default 1800), and signal (an AbortSignal to cancel the run).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `{env,userId,channel="web",conversationId=null,messages=[],ask,max=1800,signal=null}` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### decideAgentApproval

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async function decideAgentApproval(env, userId, id, action)
```

#### Description

Checks an agent approval record for a given user and approval id, verifies that the approval is actionable, and then either denies the approval (marking the approval and run as denied/blocked) or approves it (verifying payload integrity, validating the note, inserting a memory, updating the run and recording an audit event).

It also handles automatic expiration or cancellation of pending approvals when the run is no longer waiting for approval or the approval has expired.


Returns an object with an ok boolean and either a status field on success (e.g., 'approved' or 'denied') or an error string explaining why the action could not be completed.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `userId` | `Unknown` | ✅ | — |
| `id` | `Unknown` | ✅ | — |
| `action` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### cancelAgentRun

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async function cancelAgentRun(env, userId, id = "latest")
```

#### Description

Attempts to cancel an agent run for a given user.

It initializes the environment, resolves a 'latest' run id if requested, verifies the run exists and is in a cancellable status, marks the run as cancelled and requests cancellation in the database, aborts any in-memory active run, cancels any pending approvals, and records an audit event.


Returns an object indicating success or failure: on success {ok:true,status:'cancelled'}, and on failure {ok:false,error: <message>}.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `userId` | `Unknown` | ✅ | — |
| `id` = `"latest"` | `Unknown` | ❌ | — |

#### Complexity

Not analyzed

---



### listAgentRuns

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async function listAgentRuns(env, userId, id = null)
```

#### Description

Initializes the provided environment, then queries the agent_runs database table for runs belonging to the given user.

If an id is provided it returns that single run (matching run_id and user_id); otherwise it returns up to 30 most recent runs for the user ordered by creation time.


Returns either a single run object with fields runId, channel, goal, status, answer, createdAt, updatedAt when an id is supplied, or an array of such run objects (up to 30) when no id is provided; if the no-id query yields no rows it returns an empty array.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `userId` | `Unknown` | ✅ | — |
| `id` = `null` | `Unknown` | ❌ | — |

#### Complexity

Not analyzed

---



### listAgentApprovals

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async function listAgentApprovals(env, userId)
```

#### Description

Initializes the provided environment, runs a SQL query against env.DB to fetch up to 30 pending agent approval records for the given user ordered by creation time descending, and returns the query results.

The selected columns are mapped to approvalId, runId, tool, status, createdAt, and expiresAt.


Returns an array of approval objects from the query (or an empty array) extracted from r.results.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `userId` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



---

## Navigation

**↑ Parent Directory:** [Go up](./README.md)

---

*This documentation was automatically generated by AI ([Woden DocBot](https://github.com/marketplace/ai-document-creator)) and may contain errors. It is the responsibility of the user to validate the accuracy and completeness of this documentation.*
