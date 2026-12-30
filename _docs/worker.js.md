<!-- METADATA: {"source_path": "worker.js", "source_sha": "c7b96cfb334f7a26a8824159527e66d0a1a2cfc6", "extraction_quality": "structural", "model": "gpt-5-mini", "generated_at": "2026-12-30T09:03:25Z", "doc_type": "file"} -->
<details>
<summary>Documentation Metadata (click to expand)</summary>

```json
{
  "doc_type": "file_overview",
  "file_path": "worker.js",
  "source_hash": "a5e0fa770b525db31f708e4a43a1873b6ee0ed2d51a4c76af0a5e614e8d6129a",
  "last_updated": "2026-12-30T09:03:25.406308+00:00",
  "git_sha": "c7b96cfb334f7a26a8824159527e66d0a1a2cfc6",
  "tokens_used": 14050,
  "complexity_score": 6,
  "estimated_review_time_minutes": 16,
  "external_dependencies": []
}
```

</details>

[Documentation Home](README.md) > **worker**

---

# worker.js

> **File:** `worker.js`

![Complexity: Medium](https://img.shields.io/badge/Complexity-Medium-yellow) ![Review Time: 16min](https://img.shields.io/badge/Review_Time-16min-blue)

## 📑 Table of Contents


- [Overview](#overview)
- [Dependencies](#dependencies)
- [Architecture Notes](#architecture-notes)
- [Maintenance Notes](#maintenance-notes)
- [Functions and Classes](#functions-and-classes)

---

## Overview

This JavaScript module implements a collection of worker-level routines and HTTP route handlers that coordinate authentication, external API integrations, memory and session management, and tooling tasks. It provides utilities for JSON and cookie handling, date computation, and route generation alongside a set of asynchronous functions that manage OAuth flows, token persistence, GitHub interactions, repository and memory routes, and administrative or approval workflows. The file also contains functions for interacting with Telegram, queueing pull requests, and invoking external tools or microservices.

## Dependencies

No dependencies identified.

## 📁 Directory

This file is at the root of the repository. View the [directory index](./README.md) to see all files in this module.

## Architecture Notes

- Extensive use of asynchronous functions for I/O-bound operations and route handling.
- Separation between small synchronous utilities (json, cookie, day, webUrl) and higher-level async workflows (oauth, gh, repoRoute, telegramRoute).
- Dedicated functions for token persistence and external API integration (saveToken, loadToken, gh), indicating centralized credential handling.
- Multiple route-oriented functions suggesting this module is responsible for HTTP endpoint logic and background worker tasks.

## Maintenance Notes

- Provide low-level helpers for JSON responses, cookie management, date handling, and simple web URL construction (json, cookie, day, webUrl).
- Manage user sessions and usage tracking, including session creation and usage checks (session, used, take).
- Handle OAuth and token lifecycle operations, including initiating OAuth, saving and loading tokens, and making authenticated GitHub calls (oauth, saveToken, loadToken, gh).
- Expose HTTP route handlers for repository, memory, approval, admin, and Telegram interactions (repoRoute, memoryRoute, approvalRoute, adminRoute, telegramRoute).
- Support tooling and background operations such as queueing pull requests, invoking external tools, logging events, and recalling/storing memory (queuePR, useTool, logEvent, recall, memInit).


---

## Functions and Classes


### json

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def json(d, s=200):
```

#### Description

Creates a JSON response from the provided data.

It accepts the data to serialize and an optional numeric status code (defaulting to 200) to accompany the JSON output.


d is the data to be serialized into JSON; s is an optional numeric status code with a default value of 200 that can be used to indicate response status or similar metadata.

Returns a JSON-formatted response (or object) representing the serialized data together with the supplied status code.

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

A function named day that performs an operation related to a 'day' concept.

The function takes no arguments and encapsulates logic to obtain or compute a day-related value or behavior within worker.js.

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

Reads a cookie from an HTTP request object.

Given a request (req) and a cookie identifier (n), it locates and returns the corresponding cookie value.


req is the incoming HTTP request object that contains headers and cookies; n is the cookie name (or identifier) to look up within that request.

Returns the value of the requested cookie (typically a string) or null/undefined if the cookie is not present.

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

Sets a value identified by a name/key.

The function assigns v to the identifier n and records an associated age/TTL for that entry.


n is the name or key under which the value will be stored, v is the value to store, and age controls how long the stored entry should be considered valid (i.e., a TTL or lifespan).

Does not return a meaningful value (returns undefined).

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

Initiates an operation that targets the given destination specified by the to argument, optionally using the provided cookies array to include cookie data with the operation.

It is intended to perform a navigation or request-like action toward the given destination.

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

Asynchronous handler named session in worker.js that performs session-related processing using an incoming request and environment bindings.

It likely manages or responds to a session lifecycle or session-specific requests within a worker context.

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

An asynchronous function that performs an operation related to the concept named 'used' within the worker context; it accepts an environment/context object and an identifier and carries out the corresponding async work.

env is the environment or context object the function operates against, and id is the identifier (such as a resource or item id) the function acts on.

Returns a Promise that resolves with the result of the asynchronous operation (the exact shape depends on the implementation).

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

Asynchronously performs a take operation related to an entity identified by id within the given environment.

It accepts a requested quantity n and an upper bound limit, and carries out whatever retrieval or consumption logic is implemented for that identifier.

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

Add a quantity or increment identified by id within a given environment.

The function takes an environment object, an identifier, and a numeric value n and applies an addition operation for that id in the environment.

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

Handles an OAuth authentication step inside a Cloudflare Worker: it processes an incoming request and coordinates the OAuth flow (initiation, callback handling, and redirect) using environment bindings and URL information, tied to a named provider or session.

The function is asynchronous and intended to be used within worker.js to manage sign-in/sign-out or token exchange for the given provider name.


req is the incoming Request object, env contains worker environment bindings (secrets, KV, durable objects, etc.), url is the request URL or parsed URL object used to inspect query parameters or path, name identifies the OAuth provider or connection, and back is a return/redirect target used after completing the OAuth flow.

As an async function it returns a Promise that resolves to an HTTP Response (typically a redirect or a page indicating success/failure of the OAuth operation).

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

Asynchronously store or persist a token associated with a given hash in the provided environment.

It performs the necessary async operations to record the token so it can be looked up later by the hash.


Returns a Promise that resolves when the token has been saved (or the save operation completes) and rejects if an error occurs during saving.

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

Asynchronously load a token identified by the given hash from the provided environment.

It performs whatever lookup or retrieval is appropriate using env and returns the loaded token data.


Returns a Promise that resolves to the retrieved token data (or a falsy/null value if no token is found).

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

Performs an asynchronous request using the provided token to a given path, using the specified HTTP method and optional request body.

It encapsulates making that async call and returning its result.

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

Handles incoming requests for a repository-related route in the Worker; it processes the request (req) in the given environment (env) using the provided URL object (url) and takes into account whether the request is approved (approved) to determine the appropriate response.

Typically used to dispatch or gate access to repository operations based on approval and request details.


As an async function, it returns a Promise that resolves to an HTTP Response appropriate for the routed repository request.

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

Initializes memory-related state or structures for the worker using the provided environment object.

It performs any asynchronous setup required so the worker can access or manage its memory correctly.


env is an environment/configuration object that supplies whatever context, resources, or options the initialization needs (for example memory buffers, runtime hooks, or configuration flags).

Returns a Promise that resolves when the memory initialization has completed, typically with no meaningful return value.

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

Asynchronously record or transmit an event associated with a specific user and environment.

It accepts an environment/context, a user identifier, an event kind, and additional event information, and performs the logging operation in the background.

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

Asynchronously performs a recall operation in the given environment for the provided unique identifier.

It is intended to retrieve or restore state or data associated with the uid within the supplied env context.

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

Handles requests routed to the memory-related endpoint inside worker.js, processing the incoming Request object and using the provided environment bindings and URL to determine and perform the appropriate memory operation.

It acts as an async route handler that reads request details from req and url and interacts with env (e.g., KV, Durable Objects, or other bindings) to produce a response.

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

Asynchronously performs initialization for the module/entity named "ap" inside worker.js using the provided environment.

It prepares runtime state, configuration, or other setup tasks required before the rest of the worker can operate.


env is the environment or configuration object supplied to the initializer, providing runtime context, settings, or resources that apInit uses to perform its setup.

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

Asynchronously queues a pull request-related task for background processing using the provided environment and identifying information.

It accepts an environment/context object, a unique identifier and a payload containing the data to be enqueued, and schedules or stores that work for later handling.


env is the execution environment or context (e.g., access to storage, queues, or configuration), uid is a unique identifier for the PR or request, and payload is the data object describing the work to be queued.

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

Constructs a complete HTML document string using the provided title, body and script pieces.

It assembles a standard HTML page with the title placed in the <title> element and the body and script inserted into the document body or appropriate locations.


Returns a string containing the assembled HTML document.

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

Handles an approval-related HTTP route within the worker, processing the incoming request and performing whatever approval logic is required based on the request, environment, and URL.

It coordinates reading the request, using environment bindings, and producing the appropriate response for approval operations.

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

Handles administrative HTTP requests within worker.js by processing the incoming request, using environment bindings, and interpreting the provided URL to perform admin-specific actions and respond accordingly.

It routes or executes admin operations and returns the appropriate result for the caller.


As an async function, it returns a Promise that resolves to an HTTP Response (or similar result) representing the outcome of the admin request handling.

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

Asynchronously send a text reply to a Telegram chat using the provided environment and chat context.

It takes the runtime environment, a chat identifier or object, and the message text, and performs the necessary action to post that reply.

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

An asynchronous route handler named telegramRoute defined in worker.js that processes an incoming request within a worker context.

It is intended to handle Telegram-related HTTP requests or webhook events using the provided request, environment, URL and context objects.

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

An asynchronous helper named ask that performs an operation involving an environment object and a sequence of messages, optionally constrained by a max value.

It coordinates sending or processing those messages within the given env and returns the outcome when complete.


env is the environment or context object used by the operation, messages is the sequence (e.g., array) of message objects to be processed or sent, and max is an optional numeric limit that controls how much work to perform or how many messages to consider.

As an async function, it returns a Promise that resolves with the result of processing or sending the provided messages.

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

toolErr is a helper function in worker.js intended to signal or handle an error condition using the provided message and an associated status value.

It packages an error described by m together with a status code (defaulting to 400) for downstream handling or reporting.


m is the error message or payload to be reported; s is an optional status code or numeric indicator for the error, defaulting to 400 if not provided.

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

Asynchronously performs a cooperative operation against a provided server using two helper functions: one to select or pick an item and another to construct the arguments for the operation.

It orchestrates those steps and sends or applies the constructed arguments to the server, returning the eventual result of that operation.


server is the target service or connection the function will interact with; pick is a selector function used to choose an item or decision needed for the operation; makeArgs is a factory function that builds the argument list or payload to send to the server based on the picked item.

Returns a Promise that resolves with the result of performing the operation against the server (or rejects on error).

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

Accepts a single argument s and performs processing related to a web URL—e.g., constructing, normalizing, or validating a URL string based on that input.

The exact behavior (validation, normalization, or transformation) is determined by the function implementation in worker.js.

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

Asynchronously performs a tool-related operation within a worker context using the provided environment, user, and content.

It coordinates the tool invocation and returns the outcome of that operation.


env is the execution environment or context object for the worker, user identifies the user or actor on whose behalf the tool is run, and content is the input payload or data the tool should process.

Returns a Promise that resolves to the result of the tool operation (the exact shape depends on the tool's behavior).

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

Handles or defines a Progressive Web App (PWA) route based on the provided path.

The function uses the given path to determine or register routing behavior for the worker.js PWA routing logic.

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
