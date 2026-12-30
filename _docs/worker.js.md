<!-- METADATA: {"source_path": "worker.js", "source_sha": "9a4202b87e192c0e531a1430b753af1e56823ced", "extraction_quality": "structural", "model": "gpt-5-mini", "generated_at": "2026-12-30T09:08:38Z", "doc_type": "file"} -->
<details>
<summary>Documentation Metadata (click to expand)</summary>

```json
{
  "doc_type": "file_overview",
  "file_path": "worker.js",
  "source_hash": "12bdf664816345d8081084382d1887a3484133bf4915361a63563d3f4967e4c4",
  "last_updated": "2026-12-30T09:08:38.892865+00:00",
  "git_sha": "9a4202b87e192c0e531a1430b753af1e56823ced",
  "tokens_used": 14359,
  "complexity_score": 6,
  "estimated_review_time_minutes": 17,
  "external_dependencies": []
}
```

</details>

[Documentation Home](README.md) > **worker**

---

# worker.js

> **File:** `worker.js`

![Complexity: Medium](https://img.shields.io/badge/Complexity-Medium-yellow) ![Review Time: 17min](https://img.shields.io/badge/Review_Time-17min-blue)

## 📑 Table of Contents


- [Overview](#overview)
- [Dependencies](#dependencies)
- [Architecture Notes](#architecture-notes)
- [Maintenance Notes](#maintenance-notes)
- [Functions and Classes](#functions-and-classes)

---

## Overview

worker.js implements a collection of procedural helpers and request handlers used by a background worker or web service. The module exposes many top-level functions for handling JSON and cookie utilities, session and token management, OAuth flows, and integrations with external services such as GitHub and Telegram. It also contains route-like functions (repoRoute, memoryRoute, approvalRoute, adminRoute, telegramRoute) and helpers for producing HTML pages and web URLs, indicating it serves both API and web-facing endpoints.

A substantial portion of the surface is asynchronous: session, used, take, oauth, saveToken, loadToken, gh, repoRoute, memInit, logEvent, recall, memoryRoute, apInit, queuePR, approvalRoute, adminRoute, tgReply, telegramRoute, ask, mcp, useTool and others operate asynchronously. Additional utilities manage in-process state (memInit, recall, add, used), queueing (queuePR), event logging (logEvent), and external-tool invocation (useTool, toolErr). Together these functions allow the worker to coordinate authentication, external API calls, memory and queue management, and to render or respond to web and bot requests.

## Dependencies

No dependencies identified.

## 📁 Directory

This file is at the root of the repository. View the [directory index](./README.md) to see all files in this module.

## Architecture Notes

- Extensive use of asynchronous functions for IO-bound operations and external integrations
- Separation between utility functions (json, cookie, webUrl) and route/handler functions (repoRoute, memoryRoute, approvalRoute, adminRoute, telegramRoute)
- Explicit token and session management utilities (saveToken, loadToken, oauth, session)
- Functions for integrating with external services and queuing workflows (gh, queuePR, tgReply, useTool)

## Maintenance Notes

- Provide low-level HTTP and web helpers such as json, cookie, setC, go, htmlPage, and webUrl for producing responses and links.
- Handle session and token lifecycle including session, saveToken, loadToken, oauth, and related authentication flows.
- Integrate with external services and APIs through asynchronous helpers like gh (GitHub), tgReply/telegramRoute (Telegram), and useTool/mcp for external tool invocation.
- Manage in-memory state and persistent-like memory via memInit, recall, add, used, take, memoryRoute and apInit.
- Expose route-style entry points (repoRoute, memoryRoute, approvalRoute, adminRoute) and queue management functions (queuePR) to orchestrate higher-level workflows.


---

## Functions and Classes


### json

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def json(d, s=200):
```

#### Description

Creates or sends a JSON representation using the provided data and an optional numeric status value.

The function accepts a primary payload d and an optional second parameter s which defaults to 200.


d is the primary data or payload to be represented as JSON; s is an optional numeric value (default 200) typically used as a status code or similar metadata associated with the JSON output.

Returns a JSON-formatted result or response that encapsulates the provided data and the optional status value (exact form depends on the implementation).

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

The day function declared in worker.js is a no-argument routine intended to perform some operation related to "day" processing within the worker context; the extracted data does not include implementation details, so the exact behavior is not specified.

The return value is not specified in the extracted data; it may return a value or perform side effects depending on the implementation.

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

Retrieve a cookie value from an incoming request.

The function accesses the cookies associated with the provided request object and returns the cookie corresponding to the given index or name.


Returns the requested cookie's value (typically a string) or null/undefined if the specified cookie is not present.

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

Sets or updates an entry identified by n with the value v and associates an age with that entry.

In other words, it stores v under the key n and records the provided age (likely used for expiry or versioning).


n is the key or name for the entry, v is the value to store, and age is an auxiliary numeric parameter (commonly used for an age, TTL, or timestamp) that modifies or annotates the stored entry.

No explicit return value is indicated; the function likely performs the update as a side effect and returns undefined.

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

Initiates a navigation or request from the worker to the specified destination (to), optionally supplying a set of cookies with that operation.

It orchestrates moving the worker context or making the worker perform a fetch/redirect to the given target using any provided cookies.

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

An asynchronous handler function named session, defined in worker.js, that operates on an incoming request and environment context.

It likely manages or processes a user or connection session using the provided request (req) and environment (env) objects.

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

An asynchronous helper function named used that performs an asynchronous operation involving the provided environment object (env) and an identifier (id).

It encapsulates logic related to using or checking the usage of the given id within the provided environment in the worker.js context.


Returns a Promise that resolves with the result of the asynchronous operation performed for the given env and id (the exact resolved value depends on the function's internal implementation).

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

Asynchronously performs a 'take' operation in the given environment for the specified identifier, attempting to take or retrieve up to n units/items/entries while respecting the provided limit.

It encapsulates the operation as an async function so callers can await the result.


env is the execution environment or context in which the take occurs; id is the identifier for the resource or queue to take from; n is the number of units/items to request; limit is an upper bound that constrains how many may actually be taken or additional limits that govern the operation.

Returns a Promise that resolves with the outcome of the take operation (for example the items taken, a count, or an object describing the result and any metadata).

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

Adds a numeric value to an item identified by id within the given environment.

The function updates the environment's state or record for that identifier by incrementing it by n.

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

Initiates or continues an OAuth exchange in the worker context using the incoming request, environment bindings, and a target URL.

It uses the provided name to identify the specific OAuth client or provider and back to indicate a callback/return location or state, performing the necessary redirects or token handling asynchronously.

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

Asynchronously stores a token using the provided environment context and a hash identifier.

It persists the given token (likely under the provided hash) for later retrieval or validation.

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

Asynchronously load or retrieve a token identified by the given hash from the provided environment/context.

It performs the necessary asynchronous operations to fetch and return the token data associated with that hash.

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

Asynchronously sends an authenticated HTTP request to the resource identified by path, using the provided token for authentication, the specified HTTP method (defaults to "GET"), and an optional request body.

It encapsulates making the request and returning the outcome to the caller.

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

Handles requests for a repository-related route within the worker.js file.

It processes the incoming request and URL information in the given environment, applying any approval logic indicated by the approved flag to determine the appropriate response.


req is the incoming request object, env provides runtime bindings/configuration, url is the parsed request URL to route and extract path or query information, and approved is a boolean-like indicator that toggles behavior based on whether the action or requester is authorized.

Returns a Promise that resolves to an HTTP response appropriate for the repository route (i.e., a Response object).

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

Asynchronously performs the initialization of the module's memory subsystem using the provided environment.

It carries out whatever setup steps are required to prepare memory for use (e.g., allocation, mapping, or configuring state) before other code interacts with it.


env is an environment or configuration object supplied to memInit that provides the context and settings needed for the memory initialization process.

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

Asynchronously record or emit an event associated with a given user and environment, identified by a kind and accompanied by additional info.

It performs whatever logging or event-storage side effects are needed by the worker.js context.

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

An asynchronous function that performs a recall operation within a worker context using the provided environment and identifier.

It carries out whatever retrieval or reversal logic is needed for the given uid in the supplied env.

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

An asynchronous route handler in worker.js that processes requests related to a "memory" endpoint.

It receives the incoming request, environment bindings, and the request URL and performs whatever memory-related logic is implemented for that route.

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

Asynchronously performs the initialization routine for the application/worker using the provided environment configuration.

It prepares whatever runtime state, resources, or registrations the worker needs before it can handle its tasks.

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

Asynchronously enqueues or schedules work related to a pull request (PR) using the provided environment, user identifier, and payload.

It likely prepares and submits the PR information into a worker queue or processing system for later handling.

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

Constructs and returns a complete HTML document composed from the provided title, body content, and optional script.

It assembles the title into the head, inserts the body HTML, and includes the script in the resulting page.


Returns a string containing the full HTML document combining the title, body, and script.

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

An asynchronous route handler in worker.js that processes an approval-related request.

It uses the incoming HTTP request along with environment bindings and the request URL to perform whatever approval logic the application requires (e.g., validate, authorize, and respond to approval actions).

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

Handles incoming admin-related HTTP requests within the worker, routing and processing them based on the provided request, environment bindings, and URL.

It performs the logic necessary to respond to administrative endpoints in the application.


As an async function, it returns a Promise that resolves to an HTTP Response appropriate for the handled admin route.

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

Asynchronously sends a textual reply to a specified chat using the provided environment/context.

It performs the operation of delivering the given text to the target chat (likely via an external service) within worker.js.


env represents the execution environment or bindings the function uses to perform the send (for example credentials, API clients, or runtime context). chat identifies the destination chat or conversation to receive the reply, and text is the string content to be sent as the reply message.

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

Handles incoming requests for the Telegram route inside the worker.js file.

As an async route handler, it processes the incoming request and related environment, URL, and context to perform the Telegram-specific request handling and produce an HTTP response.


As an async function, it returns a Promise that resolves to an HTTP Response object to be sent back to the client (the result of processing the Telegram request).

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

Asynchronously performs a request or interaction using the provided environment and a sequence of messages, with an optional numeric limit.

It coordinates the given inputs to produce a single asynchronous result or response.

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

Reports or handles an error condition for a tool by accepting an error message and an optional status code.

The function name and signature indicate it takes a primary message argument and a numeric status with a default of 400. It is intended to be used when signaling errors within the worker.js context.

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

Asynchronously performs a coordinated operation against the given server using the provided pick function and makeArgs helper.

It likely selects or prepares request arguments via pick and makeArgs and then executes an async action on server, returning the outcome of that operation.


server is the target service or connection to act on; pick is a function used to choose or extract needed data for the operation; makeArgs is a helper that builds or formats the arguments required for the server interaction.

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

Takes an input string and produces or derives a web URL from it (for example by normalizing, validating, or formatting the supplied string into a URL form).

s is the input string to be interpreted or transformed as a web URL (e.g., a raw URL, hostname, or path).

Returns the resulting web URL as a string.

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

Asynchronously invokes or applies a tool using the provided environment, user context, and content payload.

It coordinates the interaction between the environment (env), the acting user (user), and the input data (content) to perform the tool operation and produce a result.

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

Defines or handles a Progressive Web App (PWA) route using the provided path in the worker context.

It is intended to map or process requests for PWA assets or endpoints based on the given path.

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
