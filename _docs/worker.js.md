<!-- METADATA: {"source_path": "worker.js", "source_sha": "fe05bd507822cf2d6ff4c3d0580a27724cac224c", "extraction_quality": "structural", "model": "gpt-5-mini", "generated_at": "2026-12-30T08:48:08Z", "doc_type": "file"} -->
<details>
<summary>Documentation Metadata (click to expand)</summary>

```json
{
  "doc_type": "file_overview",
  "file_path": "worker.js",
  "source_hash": "bce791f32380fe5e6a7a739b6931315baabd967214ee43b9ddd12b12f0d58393",
  "last_updated": "2026-12-30T08:48:08.559551+00:00",
  "git_sha": "fe05bd507822cf2d6ff4c3d0580a27724cac224c",
  "tokens_used": 14377,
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

This module implements a collection of worker-side utilities and route handlers for a service that integrates with external APIs, authentication, memory storage, and messaging. The file provides helpers for common tasks such as JSON responses, cookie handling, date formatting, and URL construction; it also contains higher-level asynchronous routines for session and token management, GitHub operations, memory and approval routes, Telegram replies, and tooling invocations. Several functions are named as route handlers (repoRoute, memoryRoute, approvalRoute, adminRoute, telegramRoute) and there are utilities for queuing and processing pull request related work (queuePR), logging events (logEvent), and interacting with an application/platform initialization (apInit, memInit).

## Dependencies

No dependencies identified.

## 📁 Directory

This file is at the root of the repository. View the [directory index](./README.md) to see all files in this module.

## Architecture Notes

- Extensive use of asynchronous functions for I/O-bound workflows and route handlers.
- Separation between small synchronous utilities (json, cookie, day) and higher-level async operations (session, oauth, gh, repoRoute).
- Multiple route-oriented functions suggesting integration with an HTTP server or request dispatching (repoRoute, memoryRoute, approvalRoute, adminRoute, telegramRoute).
- Token and session lifecycle management appears centrally implemented (saveToken, loadToken, session, oauth).
- Integration focal points for external systems: GitHub (gh), Telegram (tgReply, telegramRoute), and tooling invocation (useTool, toolErr).

## Maintenance Notes

- Provide basic HTTP and utility helpers including json, cookie, setC, day, go, and webUrl.
- Manage authentication state and tokens with session, oauth, saveToken, loadToken, and used/take helpers.
- Expose asynchronous route handlers and workflow functions for repositories, memory, approvals, admin operations, and Telegram integrations (repoRoute, memoryRoute, approvalRoute, adminRoute, telegramRoute).
- Integrate with external services and tooling via GitHub interactions (gh), queuing and processing PRs (queuePR), invoking tools (useTool, toolErr), and sending replies through Telegram (tgReply, telegramRoute).
- Initialize and manage in-memory and application state through memInit, apInit, recall, logEvent, add, and mcp.


---

## Functions and Classes


### json

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def json(d, s=200):
```

#### Description

Create a JSON response from the provided payload and an optional status code.

The function packages the input data into a JSON-friendly response using a default status of 200 when none is supplied.


d is the data payload to include in the JSON response; s is an optional status code (default 200) to associate with the response.

Returns a JSON-formatted response object or value representing the given data and status code.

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

This is a function named day defined in worker.js that performs day-related processing or behavior within that module.

Its exact behavior is not specified in the extracted signature, but it encapsulates whatever logic the worker needs to handle a 'day' operation or value.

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

Retrieves a cookie from the provided request object using the second argument as the selector.

It locates and returns the cookie associated with the given selector from the request.


Returns the matching cookie value (typically a string) from the request, or null/undefined if no matching cookie is found.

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

Assigns or updates an entry identified by n with the value v and an associated age.

It stores a named item (likely in a worker-level map, cache, or configuration) and attaches an age/expiration metadata when provided.


n is the name/key for the entry, v is the value to store for that key, and age is an optional numeric age or time-to-live associated with the stored value.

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

Navigates or sends a request to the destination specified by the 'to' argument, optionally including an array of cookie values.

It performs the action inside worker.js using the provided target and cookies to control or augment the request/transition.


to: a target destination or URL to navigate/send to; cookies: an optional array (defaults to empty) of cookie strings or objects that will be included with the request or applied during the navigation.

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

Handles an incoming request within a worker context, performing asynchronous session-related processing using the provided request and environment bindings.

It orchestrates whatever session logic is needed for the worker to respond to the request.


As an async function, it returns a Promise that resolves to the response produced by the session handling (typically a Response object suitable for returning from a worker).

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

Asynchronously determines whether the item identified by the given id is considered "used" within the provided environment.

It performs whatever checks are appropriate in the worker context to decide usage status and returns the result.


Returns a Promise that resolves to a value (commonly a boolean) indicating whether the specified id is marked or considered used in the given env.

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

Asynchronously performs a 'take' operation using the provided environment and identifier, requesting up to n items and constrained by an optional limit.

It coordinates the retrieval/action and returns when the operation completes.


env is the execution environment or context used for the operation, id is the identifier of the target resource or stream, n is the number of items to request or take, and limit imposes an upper bound on the amount returned or processed.

Returns a Promise that resolves with the result of the take operation (e.g., the items taken or an operation outcome).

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

Adds the numeric value n to an item identified by id within the provided environment env.

The function updates the stored value associated with that id by applying the addition.


env is the environment or collection that holds items keyed by id; id is the identifier of the item to update; n is the number to add to the existing value.

Returns the updated value associated with id after the addition (or a result indicating the update).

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

Asynchronous helper that implements an OAuth-related operation inside worker.js, using the incoming HTTP request and environment to initiate or continue an OAuth flow for a given provider or connection name, and handling redirects to or from the provided URL/back parameter.

req is the incoming HTTP Request object; env is the worker environment/configuration (bindings, secrets, etc.); url is the redirect or callback URL involved in the OAuth exchange; name identifies the OAuth provider or connection; back is a return path or state value used to send the user back after the OAuth step completes.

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

Asynchronously stores a token under a given identifier (hash) using the provided environment bindings.

It persists the token so it can be retrieved later by that hash.


env is the environment or bindings object (e.g., access to KV or other storage) used to perform the save; hash is the key or identifier under which the token will be stored; token is the value to persist.

Returns a Promise that resolves when the save operation completes (no specific return value is expected).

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

Asynchronously load and return a token identified by the given hash, using the provided environment context.

It performs the retrieval operation based on the env and hash inputs and yields the token data for further use.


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

Asynchronously performs an HTTP request using the provided token for authorization to the given path, using the specified HTTP method and optional request body.

It centralizes making authenticated calls (defaulting to GET) from worker.js.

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

Handle incoming HTTP requests for a repository-related route in the worker script.

It inspects the request and URL, applies any environment bindings, and uses the approved flag to decide how to process or authorize the request before producing a response.


req is the incoming Request object, env contains environment or binding values available to the worker, url is the parsed request URL used to determine route details, and approved is a boolean indicating whether the caller or action has already been authorized.

Returns a Promise that resolves to an HTTP Response appropriate for the repository route handling.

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

Initializes or configures the worker's memory subsystem or related state asynchronously, preparing whatever runtime structures are needed before the worker proceeds.

The function runs initialization steps that depend on the provided environment object.


env is an environment/configuration object supplied to the initializer; it likely contains settings, handles, or references the function needs to set up memory-related resources for the worker.

As an async function, it returns a Promise that resolves when the memory initialization completes.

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

Asynchronously record or emit an event associated with a given environment and user.

It accepts a user identifier, an event kind, and additional info to capture the details of that event for processing or storage.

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

Asynchronously performs a recall operation within the given environment for the entity identified by uid.

It coordinates whatever retrieval or restoration logic is associated with that identifier in the provided env context.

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

An asynchronous route handler defined in worker.js called memoryRoute that processes incoming requests related to memory functionality.

It is intended to handle a request (req) within a given environment (env) and using the provided URL (url) to determine behavior and produce an appropriate response.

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

Asynchronously performs initialization for the module using the provided environment object.

It prepares or configures runtime state required by the worker before it begins handling tasks.


env is an environment/configuration object provided to the initializer; it likely contains settings, resources, or handles (such as runtime configuration, service clients, or environment-specific flags) that apInit uses to set up the worker.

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

Asynchronously enqueues a pull request (PR) job for processing using the provided runtime environment, user identifier, and payload.

It schedules or registers the given payload (representing the PR) so worker code can handle it later.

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

Constructs a complete HTML document using the provided title, body, and script content.

It assembles those pieces into a single HTML string suitable for sending as a page response or writing to a file.


Returns a string containing the assembled HTML document with the given title, body markup, and script injected.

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

An asynchronous handler that implements the approval route logic for incoming requests.

It processes the provided request in the context of the runtime environment and the given URL to perform whatever approval-related operations are required (for example validating, approving, or routing a request).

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

Handles HTTP requests for an administrative route inside the worker, using the incoming Request, environment bindings, and the parsed URL to determine and perform the appropriate admin actions.

It performs asynchronous processing as needed to generate the admin response.


As an async handler, it returns a Promise that resolves to an HTTP Response representing the outcome of the admin request.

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

Asynchronously sends a reply associated with a given chat using the provided environment and text.

The function performs the reply operation within worker.js and returns when that operation completes.


env is an execution environment or context object used by the function, chat identifies the target conversation or recipient, and text is the message string to send.

Returns a Promise that resolves when the reply operation completes (or rejects on error).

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

An asynchronous route handler named telegramRoute defined in worker.js that handles incoming requests related to Telegram operations.

It serves as the entry point for processing a request, accessing environment bindings, the request URL, and an execution context to produce an appropriate response.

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

Asynchronously performs an "ask" operation using the provided environment, a collection of messages, and a numeric limit.

It coordinates or sends those messages within the given env context and respects the max parameter when performing the operation.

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

toolErr appears to report or produce an error condition using the provided message and an optional status code; by default it uses a 400 status.

It is intended to be called when an operation should signal an error with a message m and status s.


Returns a value used for error handling (e.g., an error object or an error response) corresponding to the provided message and status code.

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

Asynchronously coordinates an operation involving a server, using a picker callback and an argument-construction helper.

It likely selects or retrieves something via pick and then invokes further processing using arguments produced by makeArgs.


server is the target server or context for the operation; pick is a function or selector used to choose or extract an item from that server/context; makeArgs is a function that builds the arguments needed for the subsequent operation based on the picked item or server state.

Returns a Promise that resolves with the result of the coordinated operation (the eventual value produced after pick and makeArgs are applied).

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

Takes an input value and produces a web URL representation derived from that input.

The function is intended to handle or transform the provided value into a URL form suitable for web use.


Returns a string containing the resulting web URL derived from the input (e.g., a normalized or validated URL representation).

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

Asynchronously performs a tool-related operation using the provided execution environment, acting on behalf of the specified user with the given content.

It coordinates usage of a tool or service within the worker context and returns the outcome when complete.


Returns a Promise that resolves to the result or outcome of the tool operation once the asynchronous work completes.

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

Creates or resolves a Progressive Web App (PWA) route based on the provided path.

The function is named pwaRoute and accepts a single path argument to operate on.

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
