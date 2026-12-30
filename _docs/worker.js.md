<!-- METADATA: {"source_path": "worker.js", "source_sha": "fe05bd507822cf2d6ff4c3d0580a27724cac224c", "extraction_quality": "structural", "model": "gpt-5-mini", "generated_at": "2026-12-30T01:48:54Z", "doc_type": "file"} -->
<details>
<summary>Documentation Metadata (click to expand)</summary>

```json
{
  "doc_type": "file_overview",
  "file_path": "worker.js",
  "source_hash": "bce791f32380fe5e6a7a739b6931315baabd967214ee43b9ddd12b12f0d58393",
  "last_updated": "2026-12-30T01:48:54.068970+00:00",
  "git_sha": "fe05bd507822cf2d6ff4c3d0580a27724cac224c",
  "tokens_used": 14407,
  "complexity_score": 6,
  "estimated_review_time_minutes": 14,
  "external_dependencies": []
}
```

</details>

[Documentation Home](README.md) > **worker**

---

# worker.js

> **File:** `worker.js`

![Complexity: Medium](https://img.shields.io/badge/Complexity-Medium-yellow) ![Review Time: 14min](https://img.shields.io/badge/Review_Time-14min-blue)

## 📑 Table of Contents


- [Overview](#overview)
- [Dependencies](#dependencies)
- [Architecture Notes](#architecture-notes)
- [Maintenance Notes](#maintenance-notes)
- [Functions and Classes](#functions-and-classes)

---

## Overview

This module implements a collection of utility functions and request/operation handlers for a worker process that integrates with external services and manages application state. It provides helpers for HTTP-oriented operations (json, cookie, go, htmlPage), session and token management (session, saveToken, loadToken), and several route handlers for repository, memory, approval, admin, and Telegram interactions (repoRoute, memoryRoute, approvalRoute, adminRoute, telegramRoute). The file also contains GitHub and OAuth-related helpers (oauth, gh, repoRoute), tooling utilities (useTool, toolErr, mcp), and a lightweight in-memory persistence interface (memInit, add, recall, logEvent, queuePR).

## Dependencies

No dependencies identified.

## 📁 Directory

This file is at the root of the repository. View the [directory index](./README.md) to see all files in this module.

## Architecture Notes

- Extensive use of asynchronous functions for I/O-bound operations and route handling.
- Separation of concerns into small, focused module-level functions (helpers, auth, routes, persistence).
- Named functions that map to application routes or external integrations (e.g., repoRoute, telegramRoute, oauth, gh).
- Includes both initialization functions (memInit, apInit) and runtime handlers for queued or event-driven work (queuePR, logEvent).

## Maintenance Notes

- Provide HTTP and response helper utilities for JSON, cookies, and HTML page construction.
- Manage user sessions and token lifecycle, including saving and loading tokens and performing OAuth flows.
- Offer route handlers for repository operations, memory storage and recall, approval workflows, administrative actions, and Telegram replies.
- Integrate with GitHub and external tooling, queue pull request work, and support tool invocation and error handling.
- Initialize and interact with an in-memory store and record events for application state and workflow tracking.


---

## Functions and Classes


### json

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def json(d, s=200):
```

#### Description

Prepare or produce a JSON-formatted result from the provided input value.

The function accepts some data and an optional status value (defaulting to 200) and returns a JSON-style response constructed from those inputs.


d is the data to be converted into or included in the JSON result; s is an optional status indicator (default 200) used alongside the JSON payload.

Returns a JSON-style response object or representation that contains the supplied data and the provided status code.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `d` | `Unknown` | ✅ | — |
| `s` = `200` | `Unknown` | ❌ | — |

#### Complexity

Not analyzed

---



### day

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def day():
```

#### Description

A function named day that performs or provides day-related behavior; based on its name it is intended to compute, retrieve, or represent a day value or perform day-specific processing.

Returns a value representing a day or day-related result (exact type and structure are not specified in the signature).

#### Complexity

Not analyzed

---



### cookie

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def cookie(req, n):
```

#### Description

Access a cookie from an HTTP request.

The function reads cookie information from the provided request object and selects a specific cookie identified by the second argument.


req is the HTTP request object that holds cookie/header information; n identifies which cookie to retrieve (for example a cookie name or an index).

The value of the selected cookie from the request (or a missing/empty result if that cookie is not present).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `req` | `Unknown` | ✅ | — |
| `n` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### setC

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def setC(n, v, age):
```

#### Description

Sets or updates an entry identified by 'n' to the provided value 'v', optionally associating an age or expiration with that entry.

The function records or stores the (name, value) pair and uses the 'age' parameter to influence lifetime or validity.


n is the name or key for the entry to set, v is the value to assign to that key, and age is an optional parameter that specifies the entry's age, expiration, or TTL behavior.

The function does not return a value (returns undefined).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `n` | `Unknown` | ✅ | — |
| `v` | `Unknown` | ✅ | — |
| `age` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### go

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def go(to, cookies=[]):
```

#### Description

Performs an operation to go to the given destination identified by the parameter 'to', optionally using the provided 'cookies' array.

It initiates whatever navigation or transition the implementation of this worker defines, using cookies when supplied.


The function's return value is not specified in the extracted signature; it returns whatever the implementation defines (unspecified here).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `to` | `Unknown` | ✅ | — |
| `cookies` = `[]` | `Unknown` | ❌ | — |

#### Complexity

Not analyzed

---



### session

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def session(req, env):
```

#### Description

Asynchronously handles a session-related operation in the worker context using the incoming request and environment.

It processes the provided HTTP request (req) together with environment bindings (env) to perform session handling tasks such as authentication, lookup, or state management as implemented in worker.js.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `req` | `Unknown` | ✅ | — |
| `env` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### used

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def used(env, id):
```

#### Description

Asynchronously performs an operation named 'used' that accepts an environment/context object and an identifier.

It runs asynchronously and likely performs work related to the given id within the provided env.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `id` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### take

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def take(env, id, n, limit):
```

#### Description

Asynchronously takes up to n items associated with a given id within the provided environment, observing an optional limit to the number or size of items returned.

It performs this operation as an asynchronous task (returns a Promise).


env is the execution or worker environment/context the operation runs in; id identifies the resource, queue, or entity to take from; n is the requested number of items to take; limit is an optional cap that bounds how many or how much may actually be taken.

Returns a Promise that resolves with the result of the take operation, typically the items taken or an object describing the outcome.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `id` | `Unknown` | ✅ | — |
| `n` | `Unknown` | ✅ | — |
| `limit` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### add

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def add(env, id, n):
```

#### Description

Adds a quantity or value to an item or entry identified by id within the provided environment/context.

The function name and parameters imply it performs an addition or increment operation using the value n on the target identified by id in env.


env is the environment or context in which the operation occurs, id specifies the target item or record to be modified, and n is the numeric (or additive) value to apply to that target.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `id` | `Unknown` | ✅ | — |
| `n` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### oauth

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def oauth(req, env, url, name, back):
```

#### Description

Handles an OAuth-related request inside a Cloudflare Worker module: it processes the incoming request and related context to perform or continue an OAuth flow (such as initiating authorization, handling callbacks, or exchanging tokens) using the provided URL and identifiers.

Returns a Promise that resolves to an HTTP response appropriate for the OAuth step (for example a redirect, a JSON result, or an error response).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `req` | `Unknown` | ✅ | — |
| `env` | `Unknown` | ✅ | — |
| `url` | `Unknown` | ✅ | — |
| `name` | `Unknown` | ✅ | — |
| `back` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### saveToken

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def saveToken(env, hash, token):
```

#### Description

Asynchronously saves or stores a token tied to a given hash within the provided environment context.

The function performs an async operation to persist the token associated with the hash in env.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `hash` | `Unknown` | ✅ | — |
| `token` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### loadToken

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def loadToken(env, hash):
```

#### Description

Asynchronously load or retrieve a token identified by the given hash within the provided environment.

The function performs the necessary I/O or lookups to obtain the token data for use by the caller.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `hash` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### gh

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def gh(token, path, method="GET", body):
```

#### Description

Asynchronously performs an HTTP operation identified by path and method, supplying an authentication token and an optional request body.

It encapsulates making a request using the given token to the specified path with the chosen HTTP method and body payload.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `token` | `Unknown` | ✅ | — |
| `path` | `Unknown` | ✅ | — |
| `method` = `"GET"` | `Unknown` | ❌ | — |
| `body` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### repoRoute

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def repoRoute(req, env, url, approved):
```

#### Description

Handles requests for a repository-related route in worker.js.

It processes the incoming HTTP request and context (req, env, url) and uses the approved flag to determine allowed actions or responses.


As an async function, it returns a Promise that resolves to the HTTP response appropriate for the repository route handling.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `req` | `Unknown` | ✅ | — |
| `env` | `Unknown` | ✅ | — |
| `url` | `Unknown` | ✅ | — |
| `approved` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### memInit

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def memInit(env):
```

#### Description

Asynchronously initialize or configure memory-related state for the worker using the provided environment.

It prepares whatever in-memory structures or settings the worker needs before it can operate.


env is an environment or configuration object passed into the initializer; it supplies the context, resources, or options needed to perform the memory setup.

Returns a Promise that resolves when the memory initialization has completed.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### logEvent

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def logEvent(env, uid, kind, info):
```

#### Description

Asynchronously record or emit an event associated with a given user in a particular environment.

It accepts an environment/context object, a user identifier, a kind describing the event type, and an info payload with additional details, and performs the logging or persistence work without blocking the caller.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `uid` | `Unknown` | ✅ | — |
| `kind` | `Unknown` | ✅ | — |
| `info` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### recall

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def recall(env, uid):
```

#### Description

Asynchronously performs a recall operation within a worker context, using the provided environment and identifier.

It coordinates whatever retrieval or restoration logic is associated with the given uid in the specified env.


As an async function, it returns a Promise that resolves with the result of the recall operation (or completes when the operation finishes).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `uid` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### memoryRoute

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def memoryRoute(req, env, url):
```

#### Description

Handles an HTTP route in the worker.js script related to memory operations, processing the incoming request and using the environment bindings and URL to determine behavior.

It runs asynchronously to perform whatever read/write or management tasks the route implements before producing a response.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `req` | `Unknown` | ✅ | — |
| `env` | `Unknown` | ✅ | — |
| `url` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### apInit

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def apInit(env):
```

#### Description

Asynchronously performs initialization for the module using the provided environment context.

It likely prepares runtime state, configuration, or side effects required for the worker to operate before other tasks run.


env is the environment or configuration object passed into the initializer and is used to drive setup behavior (e.g., connections, options, or runtime flags).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### queuePR

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def queuePR(env, uid, payload):
```

#### Description

Asynchronously queues work related to a pull request for processing by the worker.

It accepts an environment/context, an identifier, and a payload describing the PR and schedules or enqueues that task for handling within worker.js.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `uid` | `Unknown` | ✅ | — |
| `payload` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### htmlPage

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def htmlPage(title, body, script):
```

#### Description

Constructs a complete HTML document by embedding the provided title, body content, and script into a standard HTML page structure.

The function combines these pieces into a single HTML string suitable for sending as a response or writing to a file.


Returns the assembled HTML document as a string.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `title` | `Unknown` | ✅ | — |
| `body` | `Unknown` | ✅ | — |
| `script` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### approvalRoute

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def approvalRoute(req, env, url):
```

#### Description

An asynchronous route handler named approvalRoute that processes an incoming HTTP request (req) within a worker context (env) and uses the provided URL information (url) to perform approval-related logic.

It is intended to implement the behavior for an approval endpoint inside worker.js, coordinating request data, environment bindings, and URL parameters to produce a response.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `req` | `Unknown` | ✅ | — |
| `env` | `Unknown` | ✅ | — |
| `url` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### adminRoute

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def adminRoute(req, env, url):
```

#### Description

Handles administrative HTTP requests within the worker by processing the incoming request, environment, and URL to perform admin-specific routing and actions asynchronously.

It serves as the route handler for admin endpoints in worker.js.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `req` | `Unknown` | ✅ | — |
| `env` | `Unknown` | ✅ | — |
| `url` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### tgReply

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def tgReply(env, chat, text):
```

#### Description

Asynchronously send a reply using the provided environment, target chat, and message text.

It performs the logic needed to deliver the given text to the specified chat within the context represented by env.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `chat` | `Unknown` | ✅ | — |
| `text` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### telegramRoute

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def telegramRoute(req, env, url, ctx):
```

#### Description

Handles an incoming request to the Telegram-related route inside worker.js.

It processes the request using environment bindings, the parsed URL, and the execution context to perform the route's Telegram-specific logic (e.g., webhook handling or API proxying).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `req` | `Unknown` | ✅ | — |
| `env` | `Unknown` | ✅ | — |
| `url` | `Unknown` | ✅ | — |
| `ctx` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### ask

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def ask(env, messages, max):
```

#### Description

Asynchronously performs an 'ask' operation using the provided environment, a collection of messages, and a numeric limit.

It likely coordinates processing or sending these messages and waits for a response or result before resolving.


Returns a Promise that resolves with the result of the asynchronous ask operation (e.g., a response or processed output).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `messages` | `Unknown` | ✅ | — |
| `max` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### toolErr

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def toolErr(m, s=400):
```

#### Description

toolErr is a helper function intended to signal or produce an error condition using the provided message and an optional status code.

By default it will use a status code of 400 if none is supplied.


m is the primary message or payload describing the error; s is an optional numeric status code (defaults to 400) used to indicate the error type or HTTP-like status.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `m` | `Unknown` | ✅ | — |
| `s` = `400` | `Unknown` | ❌ | — |

#### Complexity

Not analyzed

---



### mcp

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def mcp(server, pick, makeArgs):
```

#### Description

Asynchronously performs an operation that coordinates a server interaction using a selection step (pick) and an argument-construction step (makeArgs).

It likely orchestrates selecting or retrieving data via pick, building request arguments with makeArgs, and using the server to execute the resulting action.


server is the target server or connection object used to perform the operation; pick is a selector or chooser (for example a function or descriptor) that selects which item or resource to operate on; makeArgs is a function that builds the arguments needed for the server operation from the selected item or other context.

Returns a Promise that resolves with the result of the server operation.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `server` | `Unknown` | ✅ | — |
| `pick` | `Unknown` | ✅ | — |
| `makeArgs` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### webUrl

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def webUrl(s):
```

#### Description

Function named webUrl that takes a single argument s and is intended to produce or work with a web URL derived from that input.

It encapsulates logic related to constructing, normalizing, or validating a URL based on the provided s.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `s` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### useTool

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def useTool(env, user, content):
```

#### Description

Asynchronously invokes or uses a tool within the worker context, taking environment information, user identity, and the tool input content to perform the requested operation and return the outcome.

It orchestrates the call to the underlying tool using the provided parameters.


env provides runtime or configuration context for the tool call, user identifies who is requesting the operation, and content is the input or payload sent to the tool for processing.

Returns a Promise that resolves with the result or response produced by the tool invocation.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `user` | `Unknown` | ✅ | — |
| `content` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### pwaRoute

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def pwaRoute(path):
```

#### Description

Defines or registers a Progressive Web App (PWA) route using the provided path.

It associates the given path with the PWA route logic so that requests matching that path are handled appropriately.


path is the route path to be used for the PWA; it indicates which URL or path pattern should be registered or matched.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `path` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



---

## Navigation

**↑ Parent Directory:** [Go up](./README.md)

---

*This documentation was automatically generated by AI ([Woden DocBot](https://github.com/marketplace/ai-document-creator)) and may contain errors. It is the responsibility of the user to validate the accuracy and completeness of this documentation.*
