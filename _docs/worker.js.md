<!-- METADATA: {"source_path": "worker.js", "source_sha": "bb0fdc570ea78771be1ebfd3fac0ae66effbff66", "extraction_quality": "structural", "model": "gpt-5-mini", "generated_at": "2026-12-30T02:00:33Z", "doc_type": "file"} -->
<details>
<summary>Documentation Metadata (click to expand)</summary>

```json
{
  "doc_type": "file_overview",
  "file_path": "worker.js",
  "source_hash": "d1a905e73056aa2a7e5eada45cce8b44085668b15eb6166775dab58380b54d63",
  "last_updated": "2026-12-30T02:00:33.950918+00:00",
  "git_sha": "bb0fdc570ea78771be1ebfd3fac0ae66effbff66",
  "tokens_used": 13794,
  "complexity_score": 6,
  "estimated_review_time_minutes": 15,
  "external_dependencies": []
}
```

</details>

[Documentation Home](README.md) > **worker**

---

# worker.js

> **File:** `worker.js`

![Complexity: Medium](https://img.shields.io/badge/Complexity-Medium-yellow) ![Review Time: 15min](https://img.shields.io/badge/Review_Time-15min-blue)

## 📑 Table of Contents


- [Overview](#overview)
- [Dependencies](#dependencies)
- [Architecture Notes](#architecture-notes)
- [Maintenance Notes](#maintenance-notes)
- [Functions and Classes](#functions-and-classes)

---

## Overview

This module implements a collection of utility functions, asynchronous handlers and route-like entry points that coordinate web interactions, authentication, storage and external integrations. It provides low-level helpers (json, day, cookie, setC, go, htmlPage, webUrl) alongside async operations for session and token management (session, saveToken, loadToken), GitHub interaction (gh, oauth, repoRoute, queuePR), memory and persistence features (memInit, memoryRoute, logEvent, recall), and an approval/admin surface (approvalRoute, adminRoute). The module also includes Telegram-specific helpers and routing (tgReply, telegramRoute), tooling invocation (useTool, toolErr, mcp), and auxiliary functions for usage tracking and request handling (used, take, add, ask).

## Dependencies

No dependencies identified.

## 📁 Directory

This file is at the root of the repository. View the [directory index](./README.md) to see all files in this module.

## Architecture Notes

- Extensive use of asynchronous functions for I/O-bound operations and request handlers.
- Separation between small synchronous helpers (json, day, cookie, htmlPage) and higher-level async route/operation functions.
- Persistent token/session management via dedicated saveToken and loadToken functions.
- Dedicated routes for multiple integrations (GitHub, Telegram) and for memory/admin concerns.

## Maintenance Notes

- Provide helper utilities for JSON responses, cookies, dates and simple page/URL rendering.
- Manage sessions and persistent tokens via async functions to save and load credentials.
- Expose route-style async handlers for GitHub repository actions, memory access, approval and admin operations, and Telegram message handling.
- Coordinate queuing and processing of pull requests and other background tasks (queuePR, gh).
- Wrap external tool usage and error handling through useTool, toolErr and mcp, and maintain simple event logging and recall functionality.


---

## Functions and Classes


### json

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def json(d, s=200):
```

#### Description

Prepare or produce a JSON result using the provided data and an optional status code.

The function accepts a data payload and an optional numeric status value (default 200) to control the response status or metadata.


d is the primary data or payload to be turned into JSON; s is an optional numeric status value with a default of 200 (commonly used as an HTTP success status).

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

Function named day defined in worker.js that performs an operation related to a 'day' concept or processing.

It does not accept any arguments and encapsulates that day-related behavior for use within the worker module.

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

Accesses a cookie from the provided request object using the second argument as the selector.

The function retrieves a specific cookie associated with req based on n.


req is the HTTP request-like object that contains cookies; n is the selector for which cookie to retrieve (for example a cookie name or an index).

Returns the selected cookie value (or a null/undefined value if the cookie is not present).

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

Sets or updates an entry identified by n to the value v, applying an optional age to control how long the entry should persist.

This function is intended to record or update a named item with an associated lifetime.


n is the name or key of the entry to set, v is the value to store, and age (optional) controls how long the stored entry should persist (i.e., an expiry or lifetime for the stored value).

No explicit return value (behaves as a void/undefined-returning setter).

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

Initiates a navigation or transition to the destination specified by the parameter 'to', optionally supplying a set of cookies to include with the request.

It performs the action of moving/redirecting to the given target while applying any provided cookie values.


to is the target destination (for example a URL or route); cookies is an optional array of cookie entries to send along with the navigation and defaults to an empty array.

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

An asynchronous handler that processes an incoming request within the worker context named session.

It performs whatever session-related work is required (for example, reading the request, using environment bindings, and producing a session-aware result) and completes asynchronously.


Returns a Promise that resolves to an HTTP Response (the result produced by handling the incoming request).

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

Asynchronously performs an operation related to determining or handling the usage of an item identified by id within a provided environment object.

The function runs asynchronously and likely checks or records whether the given id is used in the given environment.


env is the execution environment or context the function operates in (e.g., runtime state, configuration, or workspace); id is the identifier of the item whose usage is being queried or managed.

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

Asynchronously performs a 'take' operation in the given environment for the resource or entry identified by id, attempting to take up to n units/items and applying the provided limit constraint.

It coordinates the request against env and enforces any limits before completing the operation.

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

Adds a numeric amount to an item or entry identified by id within the provided environment/context.

It performs an addition operation that updates the state associated with that id using the value n.


env is the environment or context object that holds the target entry; id selects which entry or key to update; n is the numeric amount to add to that entry.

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

Initiates and/or completes an OAuth authentication flow in a Cloudflare Worker context using the provided request and environment.

It uses the URL and provider name to route the OAuth steps and the back parameter to determine where to redirect after authentication.


req is the incoming Request object, env contains worker bindings/configuration, url is the current request URL or parsed redirect URL, name is the OAuth provider identifier, and back is a post-authentication redirect target or callback path.

Returns a Promise that resolves to an HTTP Response representing the next step or final redirect in the OAuth flow.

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

Asynchronously stores or persists the provided token associated with the given hash into the supplied environment.

It performs the save operation in an async manner, allowing callers to await completion.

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

Asynchronously load a token identified by a hash from the provided environment.

The function uses the given env context to locate and retrieve the token data associated with the hash.


env is the environment or context used to access storage or configuration; hash is the identifier (typically a string) of the token to be loaded.

Returns a Promise that resolves to the loaded token data (or null/undefined if no token is found).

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

Asynchronously performs an HTTP request identified by a path, using the provided authorization token, HTTP method, and optional request body.

It is an async helper function (named gh) intended to send a request and await the response within worker.js.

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

Handle requests for a repository route inside the worker; it processes an incoming HTTP request (req), uses environment bindings (env) and the parsed URL (url) to determine repository-specific behavior, and checks the approved flag to decide whether to allow or restrict access.

The function performs the necessary async operations and prepares the appropriate response for that route.


req is the incoming HTTP Request object, env provides runtime bindings (such as KV, secrets, or other services), url is the parsed URL for routing and query extraction, and approved is a flag indicating whether the requester has been authorized to access the repository route.

Returns a Promise resolving to an HTTP Response appropriate for the repository route handling (success, redirect, or error response).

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

Asynchronously initialize memory-related state or resources for the worker using the provided environment.

It performs whatever setup is required so the worker is ready to use memory-dependent features and completes when initialization is finished.


env is the environment or configuration object passed into the initializer; it likely contains settings and handles required to perform the memory setup.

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

Asynchronously records or logs an event identified by a user id and event kind, using the provided environment/context and any additional information.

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

An asynchronous function named recall in worker.js that performs a recall-related operation using the provided environment and identifier.

It runs asynchronous logic (e.g., fetching or restoring data) associated with the given uid within the supplied env context.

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

Handles HTTP requests for the memory-related route inside the worker.

It processes the incoming request (req), uses environment bindings (env), and inspects the request URL (url) to perform memory-related operations and produce an appropriate response.


As an async route handler, it returns a Promise that resolves to an HTTP Response representing the result of the memory route operation.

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

Asynchronously performs initialization for the 'ap' subsystem using the provided environment.

It runs startup tasks and prepares any resources or state required before the subsystem can be used.


env is an environment/configuration object passed into the initializer that supplies runtime settings, dependencies, or context needed during startup.

Returns a Promise that resolves once initialization completes (or rejects if initialization fails).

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

Asynchronously enqueue a pull request (PR) processing job into the worker system.

It accepts environment/context, an identifier, and a payload describing the PR and schedules that work for later handling.


env provides runtime environment or configuration used by the worker, uid is an identifier for the PR or request being queued, and payload contains the data required to process the PR (metadata, branches, or related information).

Returns a Promise that resolves when the enqueue operation completes (or rejects if an error occurs).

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

Generate a complete HTML document string using the provided title, body, and script snippets.

It assembles a standard HTML skeleton and injects the given title into the <title> element, the body content into the document body, and the script content into a script block.


Returns a string containing the full HTML document with the title, body content, and script embedded.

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

An asynchronous request handler defined in worker.js that implements the approval route logic.

It accepts an incoming HTTP request together with environment bindings and the parsed URL, performs whatever approval-related processing is required, and produces the appropriate response.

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

Handles administrative HTTP requests within the worker environment.

As an async route handler named adminRoute, it processes an incoming request (req) in the provided environment (env) and uses the given url to determine and perform the appropriate admin-related logic or response.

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

tgReply is an asynchronous function that sends a text reply to a Telegram chat.

It uses the provided environment and chat information to deliver the given text message to the appropriate recipient.


env represents runtime/environmental context or credentials needed to perform the send operation, chat is the target chat (ID or object) to receive the message, and text is the message string to be sent.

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

An asynchronous route handler named telegramRoute defined in worker.js that processes incoming requests related to a Telegram route.

It accepts the incoming request and contextual objects and performs whatever routing or handling logic is implemented within the function.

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

Asynchronously sends or processes a set of messages within a given environment, potentially bounded by a maximum value.

It is an async worker function named ask that coordinates work using the provided env, messages, and max parameters.


Returns a Promise that resolves to the function's result.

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

toolErr reports or produces an error condition using the provided message and an optional status code; it encapsulates an error response or handling action when something goes wrong.

The function takes a message and an optional numeric status (defaulting to 400) to indicate the type or severity of the error.


m is the error message or payload to be reported; s is an optional numeric status code that defaults to 400 and indicates the error status.

The function does not expose a special return value (it is intended for signaling/handling an error), so its observable result is the side effect of producing the error response rather than a meaningful return value.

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

Asynchronously performs a task named mcp that coordinates work involving a server, a selection mechanism, and an argument-construction helper.

It uses the provided pick and makeArgs inputs to drive the operation against the given server and completes when the asynchronous work finishes.


server is the target or context for the operation; pick is a selector or choice mechanism used to determine what to operate on; makeArgs is a helper that builds or supplies arguments needed for the selected operation.

Returns a Promise that resolves with the result of the asynchronous operation performed by mcp.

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

Accepts a single input value s and produces or derives a web URL based on that input.

The function is intended to take the provided string and produce a web-related URL representation (for example by validating, normalizing, or constructing a URL) for use elsewhere in the code.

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

An asynchronous helper that invokes or coordinates the use of a tool based on the provided environment, the acting user, and the content describing the action or input.

It orchestrates whatever operations are necessary to execute the requested tool action and may perform I/O or stateful interactions as part of that process.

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

Defines or handles a Progressive Web App (PWA) route for the given path inside worker.js.

It is intended to set up routing behavior or matching logic for requests that correspond to the provided path.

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
