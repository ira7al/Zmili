<!-- METADATA: {"source_path": "worker.js", "source_sha": "004b1d73cfba9dd9a1a72c650b9b3bd22a10320b", "extraction_quality": "structural", "model": "gpt-5-mini", "generated_at": "2026-12-30T02:03:25Z", "doc_type": "file"} -->
<details>
<summary>Documentation Metadata (click to expand)</summary>

```json
{
  "doc_type": "file_overview",
  "file_path": "worker.js",
  "source_hash": "2775e7df3cb69ad8f4113cccd651bb0928957bc20a364e788eb5f7249ce137a5",
  "last_updated": "2026-12-30T02:03:25.463808+00:00",
  "git_sha": "004b1d73cfba9dd9a1a72c650b9b3bd22a10320b",
  "tokens_used": 14424,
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

This module implements a collection of HTTP and background worker utilities for a web service that integrates with GitHub, Telegram, and an internal memory/approval system. It provides request/response helpers (json, htmlPage, cookie, setC, webUrl), session and token management (session, saveToken, loadToken, oauth, token-related helpers), and a set of async route handlers for repository and memory operations (repoRoute, memoryRoute, approvalRoute, adminRoute, telegramRoute). The module also includes functions for interacting with GitHub (gh, queuePR), recording and recalling events or memories (logEvent, recall, tgRecall, tgReply), and initialization routines for application and in-memory state (apInit, memInit).

## Dependencies

No dependencies identified.

## 📁 Directory

This file is at the root of the repository. View the [directory index](./README.md) to see all files in this module.

## Architecture Notes

- Extensive use of async functions for IO-bound handlers and integrations
- Separation between small request helpers (json, cookie, htmlPage) and higher-level route handlers
- Persistent token and session management routines (saveToken, loadToken, oauth, session)
- Dedicated functions for external integrations (GitHub via gh and queuePR, Telegram via tgReply/tgRecall/telegramRoute)
- Initialization functions for application and memory subsystems (apInit, memInit)

## Maintenance Notes

- Serialize and format HTTP responses and pages via helpers such as json and htmlPage.
- Manage cookies and session state with cookie, setC, session, saveToken, and loadToken.
- Provide async route handlers for repository, memory, approval, admin, and Telegram interactions (repoRoute, memoryRoute, approvalRoute, adminRoute, telegramRoute).
- Integrate with GitHub and queue pull request operations using gh and queuePR, and perform OAuth flows with oauth.
- Record, recall, and manipulate stored events and memories through logEvent, recall, tgRecall, and related tools.


---

## Functions and Classes


### json

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def json(d, s=200):
```

#### Description

Create a JSON-formatted response from the provided data, using an optional status code.

It packages the supplied payload into a JSON-compatible response structure and applies the given status.


d is the payload/data to be serialized into JSON. s is an optional numeric status code (default 200), typically used as an HTTP status to accompany the JSON response.

Returns a JSON response object (or equivalent) that contains the serialized data and the specified status code.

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

No implementation or docstring was provided in the extracted data, so the exact behavior of this function cannot be determined.

Based only on the name, it likely relates to a 'day' concept (for example, returning or computing a day value), but that is speculative and not verifiable from the available information.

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

Read or extract a cookie value from the given request object using the provided identifier.

The function looks up a cookie on the request (by name or numeric index) and returns its value.


req is the incoming request object that holds cookies; n is the cookie identifier (commonly a cookie name or possibly an index) used to select which cookie to return.

Returns the selected cookie's value (or null/undefined if the cookie is not present).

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

Sets or updates an entry identified by the name n to the value v and associates an age with that entry.

This function is intended to record or modify a stored item (e.g., a configuration, cache, or similar keyed value) along with its age or time-related metadata.


n is the key or name identifying the entry to set, v is the value to assign to that key, and age specifies the age, lifetime, or timestamp metadata to associate with the stored value.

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

Navigates or directs the worker to a specified destination represented by the to argument, optionally supplying an array of cookies to include with the request or navigation.

It moves execution or triggers an action toward the given target while allowing cookie data to be provided.


to is the destination or target (for example a URL or route) and cookies is an optional array of cookie values or objects to include; cookies defaults to an empty array when not provided.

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

An asynchronous handler that manages a single session-related request in the worker.js context.

It processes the incoming request and uses the provided environment bindings to perform session operations and produce an appropriate response.


req is the incoming HTTP request object to be handled; env provides environment-specific bindings (such as KV, secrets, or other runtime resources) required to fulfill the session logic.

Returns a Promise that resolves to an HTTP Response representing the result of the session handling.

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

Asynchronously performs a 'used' operation involving the provided environment and identifier.

In other words, it carries out an async task that relates the given id to the supplied env (for example, checking or marking that id as used within that environment).


Returns a promise that resolves with the result of the operation (e.g., the outcome of the check or action performed for the given id in the provided env).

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

Asynchronously performs a 'take' operation using the provided execution environment and identifier, requesting a quantity specified by n and constrained by an optional limit.

It coordinates or retrieves up to the requested amount in an asynchronous manner.


env is the execution environment or context used by the operation; id is the identifier of the resource or stream to take from; n is the number of items to request; limit is an optional cap that constrains or bounds the amount actually taken.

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

Adds or increments a value for the given identifier within the provided environment.

The function updates the environment state by applying the quantity n to the entry identified by id.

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

Handles an OAuth authorization flow for a given provider name inside a worker.

It processes the incoming request and environment, uses the provided URL and callback/back path to initiate or complete the OAuth exchange, and produces the appropriate redirect or response for the client.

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

Asynchronously saves a token associated with a given hash into the provided environment or storage.

It performs the operation within an async context, likely persisting the token so it can be retrieved later by the hash.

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

Asynchronously loads or retrieves a token identified by the provided hash using the given environment/context.

It performs whatever lookup or fetch is necessary within the worker environment to obtain the token data.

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

Make an authenticated HTTP request using the provided token to the given path, using the specified HTTP method and optional request body.

It is an async helper intended to perform network calls (e.g., to an API) and return the resulting response.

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

Handles an incoming HTTP request for a repository-related route inside the worker.

It uses the provided environment and URL context and enforces or respects the supplied approval flag when producing the response.


req is the incoming HTTP request object, env provides binding/configuration for the worker, url is the parsed request URL or route context, and approved is a boolean-like flag indicating whether the request is allowed or should receive privileged handling.

As an async route handler, it returns a Promise that resolves to an HTTP Response appropriate for the repository route.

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

Initializes or configures the worker's memory-related state using the provided environment.

It performs any asynchronous setup required so the worker can operate with the given environment.


env is the environment or configuration object used to drive the memory initialization; it likely contains settings, references, or resources the function needs to configure the worker's memory and related state.

As an async function, it returns a Promise that resolves when the memory initialization and any asynchronous setup are complete.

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

Asynchronously records or logs an event for a given user in a provided environment, using a specified event kind and associated information.

It likely performs I/O such as writing to a log, database, or external service before resolving.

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

Asynchronously performs a recall operation for a given identifier within the provided environment.

In other words, it uses the env context to retrieve or reconstitute data associated with the uid and completes when that retrieval is finished.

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

An asynchronous route handler in worker.js named memoryRoute that processes incoming requests.

It receives the request, environment bindings, and parsed URL and implements the logic for handling memory-related HTTP operations or endpoints.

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

Asynchronous initialization routine intended to perform startup or setup tasks inside the worker context using the provided environment parameter.

It prepares the worker's runtime or resources before the worker begins its main operation.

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

Asynchronously enqueue a pull request task for background processing by the worker.

It prepares and submits the provided PR payload (identified by uid) into the worker's queue or processing pipeline using the given environment context.


env provides runtime/environment context and resources needed to queue or process the task; uid is a unique identifier for the pull request or task; payload contains the pull request data or job details to be queued.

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

Constructs a complete HTML document string using the provided title, body, and script snippets.

It assembles these pieces into a standard HTML page structure (doctype, head with title, and body) and embeds the script into the page.


Returns a single string containing the assembled HTML document.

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

Handles an approval-related HTTP route within worker.js: it processes an incoming request, uses environment bindings, and the provided URL to perform whatever approval logic is required (for example validating or recording approvals and producing an HTTP response).

The function is asynchronous to accommodate network or I/O operations.


As an async function, it returns a Promise that resolves to an HTTP response (or other result appropriate for a request handler).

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

Handles incoming admin HTTP requests in the worker environment, using the provided request, environment bindings, and URL to perform whatever administrative logic is required.

It is asynchronous to allow awaiting I/O operations (for example KV, database, or network calls) while constructing the response.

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

Asynchronously performs a recall-related operation using the provided environment, target identifier, and text.

It likely uses env as runtime/context to act on the item identified by id, applying or referencing the supplied text.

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

Sends a reply message to a Telegram chat using the provided environment and chat context.

It performs the asynchronous operation of delivering the given text to the specified chat.


env provides runtime/environmental context or bindings needed to perform the network call (for example API keys or fetch), chat identifies the target Telegram chat or chat metadata, and text is the message content to send.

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

Handles HTTP requests for the Telegram route inside the worker.js module.

It is an async handler that processes incoming requests and context for Telegram-related operations within the worker environment.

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

Asynchronously performs an operation named ask that uses an environment object, a collection of messages, and a max parameter.

It coordinates or processes those messages within the provided env context and respects the max value as part of its operation.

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

Handles or records an error condition using the provided message and an optional status code.

The function accepts an error message and an optional numeric status value (defaulting to 400) and performs the error-related action.


m is the primary error message or payload to be used by the function; s is an optional numeric status or code that defaults to 400 when not supplied.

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

Asynchronously coordinates an operation against a provided server by selecting an item or option via the pick argument and preparing call arguments with makeArgs.

It likely invokes or forwards a request to the server using the chosen item and constructed arguments and returns the asynchronous result.


server is the target server or connection object to operate on; pick is a selector or chooser used to select which resource, action, or value to operate with; makeArgs is a function or factory that builds the argument list or payload to send to the server based on the chosen item.

Returns a Promise that resolves to the result of the operation performed against the server.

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

Takes an input value s and produces or processes a web URL representation for it.

The function name suggests it either validates, normalizes, or converts the provided input into a URL suitable for use on the web.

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

Asynchronously performs an operation using a specified tool or service within a given environment, on behalf of a particular user, using the provided content as input.

It coordinates execution of the tool and returns the outcome of that operation.


Returns a Promise that resolves to the result of the tool operation (e.g., success data, output produced, or an error representation) once the asynchronous work completes.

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

Registers or creates a route for a progressive web app (PWA) based on the provided path.

It ties the given path to the route-handling logic used by the service worker or routing layer in worker.js.


Returns a route descriptor or registration result that represents the configured PWA route (e.g., a handler function or an object describing the registered route).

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
