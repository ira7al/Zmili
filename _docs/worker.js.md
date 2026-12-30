<!-- METADATA: {"source_path": "worker.js", "source_sha": "076d94adf9a46773f69ddd5b27dd3d231dcc5e8b", "extraction_quality": "structural", "model": "gpt-5-mini", "generated_at": "2026-12-30T02:06:11Z", "doc_type": "file"} -->
<details>
<summary>Documentation Metadata (click to expand)</summary>

```json
{
  "doc_type": "file_overview",
  "file_path": "worker.js",
  "source_hash": "cca5ffb05242f2f546b6b6e6319285b2cb82c8d55f46d20a017da7d4c6bd62ae",
  "last_updated": "2026-12-30T02:06:11.428636+00:00",
  "git_sha": "076d94adf9a46773f69ddd5b27dd3d231dcc5e8b",
  "tokens_used": 17537,
  "complexity_score": 6,
  "estimated_review_time_minutes": 18,
  "external_dependencies": []
}
```

</details>

[Documentation Home](README.md) > **worker**

---

# worker.js

> **File:** `worker.js`

![Complexity: Medium](https://img.shields.io/badge/Complexity-Medium-yellow) ![Review Time: 18min](https://img.shields.io/badge/Review_Time-18min-blue)

## 📑 Table of Contents


- [Overview](#overview)
- [Dependencies](#dependencies)
- [Architecture Notes](#architecture-notes)
- [Maintenance Notes](#maintenance-notes)
- [Functions and Classes](#functions-and-classes)

---

## Overview

This module implements a collection of utility and request-handling functions for a worker process. It provides low-level helpers for producing JSON and HTML responses, cookie management, and simple date handling, together with asynchronous routines that manage sessions, token storage, and interactions with external services such as GitHub and Telegram. The file exposes multiple route-style functions (e.g., repoRoute, memoryRoute, approvalRoute, adminRoute, telegramRoute) and initialization routines (memInit, apInit) that orchestrate memory and application state, plus functions for queuing and processing pull-request related work (queuePR, gh). It also contains learning-related helpers (addLesson, lessonsFor, learnCommand) and logging/recall utilities (logEvent, recall, tgRecall, tgReply) used by those routes and background tasks.

## Dependencies

No dependencies identified.

## 📁 Directory

This file is at the root of the repository. View the [directory index](./README.md) to see all files in this module.

## Architecture Notes

- Extensive use of asynchronous functions for I/O and external integrations (many async functions).
- Separation between low-level helpers (json, htmlPage, cookie) and higher-level route/handler functions (repoRoute, telegramRoute, etc.).
- Functions grouped around several concerns: session/token management, GitHub integration, Telegram integration, memory/persistence, and learning/lesson handling.
- Explicit init routines for memory and application state (memInit, apInit) indicating runtime initialization steps.

## Maintenance Notes

- Provide basic response utilities and helpers (json, htmlPage, cookie, setC, day) used across the worker.
- Manage session and token lifecycle including persisting and loading tokens (session, saveToken, loadToken).
- Implement route handlers for repository, memory, approval, admin, and Telegram integrations (repoRoute, memoryRoute, approvalRoute, adminRoute, telegramRoute).
- Coordinate external integrations such as GitHub operations and pull-request queuing (gh, queuePR) and Telegram messaging (tgReply, tgRecall).
- Initialize and manage in-memory and application state (memInit, apInit) and provide learning/lesson management functions (addLesson, lessonsFor, learnCommand).


---

## Functions and Classes


### json

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def json(d, s=200):
```

#### Description

Create a JSON-formatted response from the provided data, using an optional status value defaulting to 200.

The function packages the input into a JSON representation suitable for returning from a worker or HTTP handler.


d is the payload or data to be serialized to JSON; s is an optional numeric status value (default 200) typically used as an HTTP status code.

Returns a JSON response object or structure that contains the serialized data and the specified status code.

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

The extracted data only identifies a JavaScript function named day with no parameters; its exact behavior is not specified in the provided information.

Based on the name, it likely performs some operation related to a 'day' concept, but the precise intent and logic are not available from the extraction.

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

Performs a cookie-related operation on a request object (req), using the second argument n as an index or count to select or limit which cookie(s) are handled.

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

Sets an entry identified by the name n to the provided value v and associates it with an age or lifetime.

The function stores or updates the item C using the given name, value, and age information.


n is the identifier or key for the entry being set, v is the value to assign to that key, and age specifies the age or time-to-live for the stored entry (likely used to expire or version the item).

Returns nothing (undefined); it performs the set/update as a side effect.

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

Initiates navigation or a request to the destination specified by the to parameter, optionally including an array of cookies to be sent or applied as part of that navigation.

It serves to move execution or trigger a fetch/action toward the given target while carrying along any provided cookies.


to is the target destination (for example a URL or route) to navigate or send a request to; cookies is an optional array of cookie objects or strings that will be included with the navigation/request.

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

Asynchronously handles a session-related operation for an incoming request in the worker environment.

It uses the provided request (req) and environment bindings (env) to establish, validate, or modify session state and produce the appropriate outcome for that request.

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

Asynchronous worker function named "used" that takes an environment and an identifier and performs an asynchronous operation related to that identifier within the given environment (for example: checking, marking, or updating usage).

It runs in the context of worker.js and is intended to operate on or query resources identified by the id parameter.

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

Asynchronously takes up to a specified number of items (or units) identified by id from the provided environment, applying an optional limit to bound the operation.

It performs the operation inside an async context and enforces any supplied cap on how many items can be taken.


env is the environment or context object from which items are taken; id identifies the specific resource, queue, or collection to operate on; n is the requested number of items to take; limit is an optional upper bound that constrains how many items will actually be taken.

Returns a Promise that resolves with the result of the take operation (for example, the items taken or a summary/count of what was taken).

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

Performs an add operation using the provided environment, identifier, and value.

It applies or records the quantity n for the item or key represented by id within the context represented by env.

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

Handle an OAuth authorization or callback flow inside a Cloudflare Worker.

It processes the incoming Request and environment bindings, uses the provided URL and provider name to drive the OAuth steps, and ultimately redirects or returns the appropriate response back to the caller.


req is the incoming Request to handle, env contains worker environment bindings (secrets, KV, or durable objects), url is the request URL or URL object used to build OAuth endpoints, name identifies the OAuth provider, and back is the post-authentication return location or state parameter.

Returns a Response appropriate for the OAuth step (for example a redirect to the provider, a redirect back to the application, or an HTTP response containing error or token information).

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

Asynchronously store or persist a token value tied to a given hash using the provided environment/context.

It likely writes the token into some storage or binding available on env so it can be retrieved later by the hash key.


env represents the environment or context (e.g., storage bindings or runtime context) used to perform the save operation; hash is the key or identifier under which the token will be stored; token is the value to be saved.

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

Asynchronously loads or retrieves a token identified by the provided hash within the given environment.

It performs whatever lookup or initialization is required to obtain that token for use by the worker.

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

Asynchronous helper that performs an HTTP request to a specified path using the provided authentication token, HTTP method (defaults to GET), and optional request body.

It centralizes making authenticated network calls within worker.js.


token is the authentication credential used for the request; path is the endpoint or resource path to call; method is the HTTP verb to use (defaults to "GET"); body is an optional payload sent with the request for methods like POST or PUT.

Returns a promise that resolves with the result of the HTTP request (the response/value produced by the network call).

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

Handles incoming requests for a repository-related route inside the Worker.

It processes the HTTP request, uses the provided environment and URL information, and applies the approved flag to determine allowed behavior or content for that route.


req is the incoming Request object, env holds runtime bindings (like KV, secrets, or other services), url is the parsed request URL, and approved is a flag (likely boolean) indicating whether the request is authorized or should use an approved code path.

As an async route handler, it returns a Promise resolving to an HTTP Response appropriate for the repository route (success, redirect, or error responses).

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

Asynchronously initializes the worker's memory or storage subsystem using the provided environment.

It performs setup tasks required for the module to prepare its in-memory structures or restore persisted state before use.


env is an environment or configuration object passed into the initializer that supplies settings, handles, or resources the function needs to configure memory.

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

Asynchronously record or report an event associated with a given environment and user.

It accepts an environment context, a user identifier, an event kind, and additional info about the event and performs logging or reporting work.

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

An asynchronous function named recall located in worker.js that performs a recall operation using the provided environment/context and an identifier.

It coordinates whatever retrieval or processing labeled "recall" is meant to do within the given environment for the specified uid.


env is the execution environment or context object the function operates within; uid is an identifier (for example, a user or resource id) that the recall operation targets.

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

An asynchronous route handler defined in worker.js that implements the "memoryRoute" endpoint.

It is intended to process an incoming request within the worker environment and the provided URL, performing whatever memory-related routing logic is implemented inside the function.


As an async function, it returns a Promise that resolves to an HTTP response (e.g., a Response object) representing the result of handling the request.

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

Asynchronously performs initialization for the module or application using the provided environment.

It likely sets up runtime state, resources, or configuration needed before other code can run.


env is an environment or configuration object passed into the initializer that supplies context, settings, or dependencies required during setup.

Returns a Promise that resolves when initialization completes (or rejects if initialization fails).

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

Asynchronously enqueue a pull request (PR) for processing by the worker.

It accepts runtime environment/context, an identifier, and the payload representing the PR and schedules or queues that work item for later handling.


env provides the runtime environment or configuration used by the worker (e.g., services, DB connections); uid is a unique identifier for the PR or requesting entity; payload contains the PR data or metadata that the worker will process.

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

Builds and returns a complete HTML page string using the provided title, body, and script content.

It composes a standard HTML document (including head with title and a body) and injects the given script into the page.


Returns a string containing the generated full HTML document ready to be served or written to a file.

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

Handles an approval-related route in a Worker environment, processing an incoming request and related environment and URL context to perform approval logic and produce an appropriate response.

It is implemented as an asynchronous function, so it likely performs I/O such as fetching, validating, or updating approval state before returning.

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

Handles incoming requests for the application's administrative route, performing whatever routing, authentication, or admin-specific logic is needed to produce the appropriate response.

It runs asynchronously to allow I/O such as environment lookups or network calls while constructing the admin response.


Returns a Promise that resolves to an HTTP response object representing the result of handling the admin route request.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `req` | `Unknown` | ✅ | — |
| `env` | `Unknown` | ✅ | — |
| `url` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### tgRecall

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def tgRecall(env, id, text):
```

#### Description

Asynchronous function tgRecall defined in worker.js that performs a recall-related operation using the provided environment, identifier, and text.

It likely sends or applies a recall/update action for the item identified by id within the given env, using text as the associated content or message.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `id` | `Unknown` | ✅ | — |
| `text` | `Unknown` | ✅ | — |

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

Asynchronously sends a textual reply to a Telegram chat using the provided environment and chat context.

It performs the action of delivering the given text message to the specified chat.


env is the execution/environment object (likely containing API clients, credentials, or configuration), chat identifies the target chat (an id or chat object), and text is the message string to send to that chat.

Returns a Promise that resolves when the reply operation completes (e.g., after the message is sent) or rejects on error.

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

Asynchronously handles an incoming HTTP route related to Telegram within worker.js.

It processes the request and uses the provided environment, parsed URL, and execution context to produce the appropriate response for that route.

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



### lq

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def lq(env, q, *a):
```

#### Description

lq is a function that takes an environment object, a primary parameter q, and any number of additional arguments, and performs an operation that combines or uses those inputs.

It acts as a small utility or helper within worker.js to process q in the context of env with the extra arguments provided.


env is the environment or context in which the function operates; q is the primary item being acted on (for example a query or task); ...a collects any additional positional arguments passed to the function.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `q` | `Unknown` | ✅ | — |
| `a` | `Unknown` | ❌ | — |

#### Complexity

Not analyzed

---



### addLesson

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def addLesson(env, who, text):
```

#### Description

Asynchronously adds a lesson using the provided environment/context, the actor identifier, and the lesson text.

It performs the operation of creating or storing a lesson entry based on those inputs.


env is the execution environment or context used by the function; who identifies the actor or owner responsible for the lesson; text is the lesson content to be added.

Returns a Promise that resolves when the lesson has been added, typically yielding the created lesson record or an operation result.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `who` | `Unknown` | ✅ | — |
| `text` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### lessonsFor

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def lessonsFor(env, who):
```

#### Description

Asynchronously fetches or computes the lessons associated with a given subject or user within the provided environment.

The function aggregates whatever lesson data is relevant for the specified "who" and returns it for further processing.


env is the execution context or environment object that provides access to data sources, configuration, or services needed to fetch lessons. who identifies the target entity (a user, class, or identifier) for which lessons should be retrieved.

Returns a Promise that resolves to the lessons data (e.g., an array or collection of lesson objects) relevant to the given "who" within the provided environment.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `who` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### learnCommand

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def learnCommand(env, who, text, say):
```

#### Description

An asynchronous function that implements the 'learnCommand' operation, likely processing input to learn or register a new command based on the provided text and interacting via the provided say callback.

It coordinates environment/context (env), the actor (who), and the command text to perform the learning action.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `who` | `Unknown` | ✅ | — |
| `text` | `Unknown` | ✅ | — |
| `say` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### feedback

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def feedback(env, cq):
```

#### Description

Asynchronously processes feedback using the provided runtime environment and a feedback-related payload.

It coordinates whatever actions are needed with the given environment and the cq object to complete the feedback operation.


env is the runtime environment or context used by the function (configuration, services, or resources it needs). cq is the feedback-related payload or command/query object that the function processes or forwards.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `cq` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### lessonsRoute

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def lessonsRoute(req, env, url):
```

#### Description

An asynchronous route handler for the lessons endpoint that processes an incoming HTTP request, uses provided environment bindings, and the parsed URL to determine and return the appropriate lessons-related response.

It orchestrates request handling logic for lesson resources (for example listing, fetching, or other lesson operations) within worker.js.


Returns a Promise that resolves to an HTTP Response object representing the result of the lessons route handling (e.g., JSON data, status codes, or error responses).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `req` | `Unknown` | ✅ | — |
| `env` | `Unknown` | ✅ | — |
| `url` | `Unknown` | ✅ | — |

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

Asynchronously performs an 'ask' operation using the provided environment and a sequence of messages, optionally constrained by a numeric limit.

It orchestrates sending or processing the messages and produces a resulting response based on the given inputs.


env is an execution environment or context object used by the function; messages is a collection (e.g., array) of message objects or strings to be processed; max is a numeric limit that constrains the operation (for example a maximum number of tokens, items, or responses).

Returns a Promise that resolves to the result of the ask operation (the processed response or output produced from the messages).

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

Create and return a standardized error response for tools or requests, using the provided message and an optional status code (defaulting to 400).

It packages the error information so callers can send or handle a consistent error payload.


m is the error message or payload to include; s is an optional numeric status code, defaulting to 400, typically used as an HTTP-style status indicator.

Returns a structured error object containing the message and status code for use by the caller or to be sent as a response.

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

Asynchronously performs a coordinated operation using a provided server handle and two helper values/functions.

It likely uses `pick` to select or extract needed data and `makeArgs` to construct the arguments for the operation against `server`.


server is the target server or connection object the function will act on; pick is a selector or function used to choose data or actions; makeArgs is a function that builds the argument list or payload for the server operation.

Returns a Promise that resolves with the result of the server operation (or rejects on error).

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

Takes an input value and produces or normalizes a web URL based on that input.

It is intended to convert or canonicalize the provided argument into a URL suitable for web use.


s is the input (typically a string) representing a URL, hostname, or path that the function will convert or normalize into a web URL.

Returns a string containing the resulting web URL after construction or normalization.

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

Asynchronously invokes or routes a tool-related operation using the provided environment, the invoking user, and the content to operate on.

It coordinates execution of the tool action and returns the outcome of that operation.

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

Registers or resolves a Progressive Web App (PWA) route for the given path.

The function is intended to handle routing logic related to the provided path value within worker.js.


Returns a value used by the caller to register or match the provided PWA route (the exact return shape depends on the implementation).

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
