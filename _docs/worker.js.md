<!-- METADATA: {"source_path": "worker.js", "source_sha": "aeed0de0be08e3636f977e1a4bdb28cf987e4082", "extraction_quality": "structural", "model": "gpt-5-mini", "generated_at": "2026-12-30T19:01:06Z", "doc_type": "file"} -->
<details>
<summary>Documentation Metadata (click to expand)</summary>

```json
{
  "doc_type": "file_overview",
  "file_path": "worker.js",
  "source_hash": "e3ba06c48c8a273a2ba5bf282e2a4da1852dccbf35df7fa40e54dfcd224051a4",
  "last_updated": "2026-12-30T19:01:06.172656+00:00",
  "git_sha": "aeed0de0be08e3636f977e1a4bdb28cf987e4082",
  "tokens_used": 27621,
  "complexity_score": 6,
  "estimated_review_time_minutes": 18,
  "external_dependencies": []
}
```

</details>

[Documentation Home](README.md) > **worker.js**

---

# worker.js

> **File:** `worker.js`

![Complexity: Medium](https://img.shields.io/badge/Complexity-Medium-yellow) ![Review Time: 18min](https://img.shields.io/badge/Review_Time-18min-blue)

## 📑 Table of Contents


- [Overview](#overview)
- [Dependencies](#dependencies)
- [Architecture Notes](#architecture-notes)
- [What This File Does](#what-this-file-does)
- [Functions and Classes](#functions-and-classes)

---

## Overview

This file implements a collection of helper utilities and route handlers for a web service that combines session management, rate-limited per-user usage tracking, OAuth and GitHub App interactions, memory and approvals storage, Telegram webhook handling, and small tooling integrations. It exposes functions to create standardized HTTP responses and pages (json, go, htmlPage), to read and set cookies, and to produce the current date string. The code includes many async routines that interact with an environment-backed SQLite database for sessions, tokens, usage records, memories, approvals, and events, and it also performs encryption/decryption of stored tokens using AES-GCM.

Several functions encapsulate external API interactions: GitHub REST API requests and GitHub App installation token creation, an OAuth authorization flow for arbitrary providers, Telegram webhook setup and message handling, a generic chat completion caller (ask), and a custom MCP JSON-RPC caller (mcp). Route handlers coordinate these pieces for specific endpoints (repoRoute, memoryRoute, approvalRoute, adminRoute, telegramRoute) and enforce checks such as session validation, origin and rate limits, and approval quotas. Utility helpers provide SQL-backed usage accounting (used, take, add), token persistence (saveToken, loadToken), and other small helpers (toolErr, webUrl).

## Dependencies

No dependencies identified.

## 📁 Directory

This file is at the root of the repository. View the [directory index](./README.md) to see all files in this module.

## Architecture Notes

- Extensive use of async functions for I/O-bound operations and route handlers.
- Interaction with an environment-provided SQLite database for persistent state (sessions, tokens, usage, memories, approvals, events).
- Encryption/decryption of sensitive data using AES-GCM with per-item IVs stored alongside ciphertext.
- Encapsulation of external HTTP API calls (GitHub, Telegram, chat completion API, custom MCP) with helper functions that centralize headers and token handling.
- Route-oriented design: specific functions implement full request handling logic for distinct URL paths (repoRoute, memoryRoute, approvalRoute, adminRoute, telegramRoute).

## What This File Does

- Create consistent HTTP responses and pages, including JSON responses, redirects with Set-Cookie headers, and Arabic right-to-left HTML pages.
- Manage sessions and authentication-related flows, including cookie parsing, session lookup against a database, OAuth authorization, and GitHub App token generation and API requests.
- Persist and retrieve encrypted tokens in a SQLite tokens table using AES-GCM, and provide utilities to save and load those tokens.
- Maintain per-user daily usage accounting with functions to read, initialize, increment, and atomically limit usage counts in the database.
- Provide route handlers for repository operations, memories, approvals, admin functions, and Telegram bot integration, coordinating validation, database operations, rate limits, and external API calls.


---

## Functions and Classes


### json

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function json(d, s = 200)
```

#### Description

Creates an HTTP Response whose body is the given data encoded as JSON, using the provided numeric HTTP status code (default 200) and always setting the Cache-Control header to "no-store".

Returns a Response object produced by Response.json with the supplied body, status, and headers.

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
function day()
```

#### Description

Creates a new Date for the current moment, converts it to an ISO 8601 string, and returns the first 10 characters of that string (the date portion in YYYY-MM-DD format).

Returns a string containing the current date in ISO format (YYYY-MM-DD).

#### Complexity

Not analyzed

---



### cookie

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function cookie(req, n)
```

#### Description

Extracts the value of a cookie named n from the request's Cookie header by reading req.headers.get("cookie"), searching for a name=value pair for n using a regular expression, and returning the captured value.

Returns the cookie value as a string if found, or undefined if the named cookie is not present.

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
function setC(n, v, age)
```

#### Description

Constructs and returns a single Set-Cookie string by concatenating the provided name, value, and Max-Age along with fixed cookie attributes Path=/, HttpOnly, Secure, and SameSite=Lax.

The function does no encoding or validation and simply assembles these parts into one string.


n is the cookie name, v is the cookie value, and age is used as the Max-Age attribute (presumably in seconds).

Returns a string in the form 'name=value; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=age'.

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
function go(to, cookies = [])
```

#### Description

Creates an HTTP redirect Response that instructs the client to navigate to the given URL.

It builds a Headers object with a Location header set to the provided 'to' value and appends any provided cookie strings as Set-Cookie headers.


Returns a Response object with status 302 and the headers containing Location plus any appended Set-Cookie entries for the provided cookies.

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
async function session(req, env)
```

#### Description

Reads a cookie named "zs" from the incoming request, and if present hashes its value and queries the database for a session row whose hash matches, whose expires timestamp is in the future, and whose uid begins with 'github:'.

If the cookie is missing the function immediately returns null.


req is the incoming request object used to read the "zs" cookie; env is an environment object providing a DB connection and any other helpers (used here for env.DB).

Asynchronously returns the first matching session row (uid and name) from the database, or null if the cookie is missing or no matching, non-expired GitHub-prefixed session is found.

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
async function used(env, id)
```

#### Description

Queries the environment's database for the current day's usage record for the given uid and returns the stored used value.

It prepares and executes a SELECT on the usage table filtering by uid and the current day, and returns 0 if no record is found.


env is expected to provide a DB object with a prepare method; id is the uid value used to look up the row in the usage table.

Returns the numeric 'used' value from the found row, or 0 if no row exists for that uid and day.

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
async function take(env, id, n, limit)
```

#### Description

Ensures there is a usage row for the given user id and the current day (inserting one with used=0 if missing), then attempts to increment that day's used count by n only if the new used value would not exceed the provided limit.

It performs the check-and-increment in a single UPDATE statement and returns whether the update actually changed a row.


Returns a boolean: true if the UPDATE changed a row (the increment was applied), otherwise false.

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
function add(env, id, n)
```

#### Description

Prepares and runs an SQL UPDATE that adjusts the usage count for a specific user and day.

It adds the provided n value to the existing used column for the row matching uid=id and the current day, but ensures the stored used value does not go below zero by using MAX(0, used + ?).


Returns the result of calling .run() on the bound prepared statement (the execution result object from the database driver).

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
async function oauth(req, env, url, name, back)
```

#### Description

Handles an OAuth authorization flow for a provider identified by name: it initiates the authorization request by redirecting the user to the provider's auth URL with a generated state, validates the callback (checking error, code, and state), exchanges the code for an access token, fetches the user profile, creates and stores a session (and optionally stores the provider token), and sets cookies before redirecting to the application root.

It logs and returns specific failure responses for missing configuration, network errors, invalid responses, or storage failures.


Returns responses produced by helper go(...) calls (redirects with cookie-setting operations) or a plain Response when the provider is not configured; failure paths also trigger go(...) redirects via the fail helper.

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



### fail

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function fail(reason, status)
```

#### Description

Logs an OAuth failure to the console using console.error with the literal tag "oauth_failure", a name variable, the provided reason, and the provided status (or empty string if status is falsy), then calls go(...) to navigate to "/?login=failed&reason=" plus the URL-encoded reason and returns that call's result.

Returns the value produced by calling go with the constructed failure URL (/ ?login=failed&reason=encodedReason).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `reason` | `Unknown` | ✅ | — |
| `status` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### saveToken

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async function saveToken(env, hash, token)
```

#### Description

Generates a random 12-byte IV, encrypts the provided token string with AES-GCM using a key obtained from aes(env), and stores the hash, the base64-encoded IV, and the base64-encoded ciphertext into a SQLite table named 'tokens', creating the table if it does not already exist.

This async function returns a Promise that resolves when the database insert and related operations complete (no explicit return value).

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
async function loadToken(env, hash)
```

#### Description

Queries a database for a row in the tokens table with the given hash, and if found decrypts the stored data with AES-GCM using an IV from the row and a key obtained from aes(env), then returns the decrypted bytes decoded as a UTF-8 string.

If no row is found it returns null.


Returns the decrypted token as a UTF-8 string when a matching row is found, or null if no row was found.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |
| `hash` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### githubAppToken

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async function githubAppToken(env)
```

#### Description

Generates a GitHub App installation access token by reading app credentials from the provided env object, creating and signing a JWT with the app private key, exchanging that JWT for an installation access token via the GitHub REST API, and returning the issued token.

The function validates presence of required env values, handles PEM decoding and DER conversion for RSA keys, and throws on error responses.


env: an object expected to provide GITHUB_APP_ID, GITHUB_APP_INSTALLATION_ID, and GITHUB_APP_PRIVATE_KEY (PEM) as strings; the function reads these keys from env and will throw if any are missing.

Returns a Promise that resolves to the installation access token string returned by GitHub.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `env` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### tlv

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function tlv(tag, value)
```

#### Description

Constructs a TLV byte sequence: it takes a tag byte and a value byte array, encodes the length using short-form (one byte) if <128 or long-form (leading 0x80 | length-of-length followed by big-endian length bytes) otherwise, and returns the concatenation of tag, encoded length, and value.

Returns a Uint8Array containing [tag, encoded length bytes, ...value].

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `tag` | `Unknown` | ✅ | — |
| `value` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### join

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function join(...parts)
```

#### Description

Creates a new Uint8Array whose contents are the concatenation of all provided array-like byte segments.

It computes the total length, allocates a Uint8Array of that size, copies each part into it in order, and returns the combined buffer.


parts is a variadic list of byte arrays (objects with a length property and compatible with Uint8Array.set), i.e. the segments to concatenate.

Returns a single Uint8Array containing all input parts concatenated in the same order.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `parts` | `Unknown` | ❌ | — |

#### Complexity

Not analyzed

---



### gh

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async function gh(token, path, method = "GET", body)
```

#### Description

Performs an HTTP request to the GitHub API by calling fetch with the given path on https://api.github.com, using the supplied HTTP method, Bearer token for Authorization, a fixed User-Agent header, and an Accept header for the GitHub v3+ JSON format.

If a body is provided it is JSON-stringified; the function throws an Error with an attached status property when the response is not ok.


token is used as the Bearer token in the Authorization header; path is appended to https://api.github.com to form the URL; method defaults to "GET" if not given; body, when present, is JSON.stringified and sent as the request body.

Resolves to null when the response status is 204, otherwise resolves to the parsed JSON response body.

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
async function repoRoute(req, env, url, approved)
```

#### Description

Handles requests under the /repo routes for a GitHub App-backed web service.

It verifies GitHub App configuration and user session, enforces rate limits and origin checks, reads or updates files in a specific repository (ira7al/Zmili), can queue or create pull requests from submitted file edits, and returns appropriate JSON or HTML responses and error statuses.


Asynchronously returns HTTP Responses (JSON objects or an HTML page) indicating success, errors, pending approval status, or redirect URLs for created pull requests.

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
async function memInit(env)
```

#### Description

Initializes database schema for a given environment by creating two tables if they do not already exist.

If the database handle has already been initialized (tracked via ready), the function returns immediately; otherwise it runs two CREATE TABLE IF NOT EXISTS statements and then marks the database handle as ready.


env is expected to be an object containing a DB property that provides a prepare(...).run() API for executing SQL statements against the database.

An async function that returns a Promise which resolves to undefined once initialization completes.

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
async function logEvent(env, uid, kind, info)
```

#### Description

Initializes an in-memory environment and attempts to insert an event record into env.DB's events table with columns uid, kind, info, and at.

The function truncates info to 300 characters, uses Date.now() for the at timestamp, and logs an error message to console on failure.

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
async function recall(env, uid)
```

#### Description

Initializes memory for the given environment, fetches up to 20 most recent rows from the memories table for the provided uid, and if any are found returns an Arabic-labeled string containing a JSON array of the memory texts (truncated to 3000 characters).

If no memories are found or an error occurs, it returns an empty string.


Returns a string with an Arabic prefix plus a JSON-encoded array of the retrieved memory texts truncated to 3000 characters, or an empty string if there are no results or an error occurs.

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
async function memoryRoute(req, env, url)
```

#### Description

Handles requests for the /memory UI and the /memory/api endpoint: it serves an HTML page at /memory, requires an authenticated session for /memory/api, initializes the memory database, and implements GET to list memories and recent events, POST to validate and insert a new memory (with content and quota checks), and DELETE to remove a memory by id.

It also enforces origin checks for non-GET methods and rejects inputs containing obvious secrets or overly long/empty text.


Returns Response objects (an HTML Response for /memory or JSON responses produced by the json(...) helper) corresponding to success or various error conditions.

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
async function apInit(env)
```

#### Description

Initializes a database backing for approvals: if the provided env.DB has not already been initialized (tracked by apReady), it runs a CREATE TABLE IF NOT EXISTS statement to ensure an approvals table with columns (id, uid, payload, status, at) exists, then marks env.DB as initialized by adding it to apReady.

env is expected to be an object that contains a DB property; DB must expose a prepare(sql).run() API used to execute the CREATE TABLE statement.

As an async function it returns a Promise that resolves when the initialization completes (no explicit return value).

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
async function queuePR(env, uid, payload)
```

#### Description

Initializes the environment, removes approval records older than 24 hours, checks how many pending approvals the given user currently has, and if fewer than 5 inserts the provided payload as a new pending approval record with the current timestamp.

If the user already has 5 or more pending approvals the function does not insert a new record.


Returns a boolean: true if the payload was inserted as a new pending approval, or false if insertion was skipped because the user already has 5 or more pending approvals.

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
function htmlPage(title, body, script)
```

#### Description

Creates and returns an HTTP Response whose body is a complete HTML document.

The HTML document uses Arabic language and right-to-left direction, injects the provided title into the <title> and an <h2>, inserts the provided body HTML where shown, embeds inline styles and a small client-side script that defines helper functions ($ and el) and then appends the provided script string, and sets response headers for content type and X-Frame-Options.


Returns a new Response object whose body is the generated HTML string and which includes Content-Type: text/html;charset=utf-8 and X-Frame-Options: DENY headers.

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
async function approvalRoute(req, env, url)
```

#### Description

Handles HTTP requests for an approvals endpoint.

It serves an HTML page at /approvals, exposes a JSON API at /approvals/api that returns pending approvals for the authenticated user (GET), and accepts POST requests to approve or reject an approval: it validates session and origin, claims the approval atomically, logs rejections, and for approvals forwards the payload to a /repo/pr handler and updates the approval status based on the result.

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
async function adminRoute(req, env, url)
```

#### Description

Handles requests under the admin routes.

If the pathname is "/admin" it returns an HTML admin page with a password form; if the pathname is "/admin/api" it enforces an API key header, initializes application state, queries the database for several counters (today's tokens, active sessions, pending approvals in last 24h, events in last 24h) and returns those counts as JSON; for other paths it returns a 404 JSON error and if the API key is missing or wrong it returns a 401 JSON error.


Produces HTTP responses: an HTML page for "/admin" or JSON responses for errors and for the "/admin/api" statistics payload.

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
async function tgReply(env, chat, text)
```

#### Description

Handles an incoming Telegram chat message: it splits pasted multiline input into individual lines and dispatches supported commands line-by-line, processes specific commands (/start, /remember, /memory), manages a per-user memory store, composes a conversation context (including recent history and recalled memories), calls external tooling and an AI 'ask' function to produce a reply, enforces per-user and global rate/usage limits, records the message exchange in a database, and sends the reply back to the Telegram chat.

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
async function telegramRoute(req, env, url, ctx)
```

#### Description

Handles incoming HTTP routes related to a Telegram bot: it checks that a bot token is configured, supports a /telegram/setup endpoint to set a webhook and return bot info, and processes POST requests to /telegram/webhook verifying a secret token, deduplicating updates, recording usage, and dispatching a reply task for private chat text messages.

For non-matching routes or invalid requests it returns appropriate JSON error responses and HTTP status codes.


The function responds with JSON objects and appropriate HTTP status codes (e.g., success {ok:true} for handled webhooks, error objects for missing token, not found, unauthorized, or bad request); it may also defer asynchronous reply work via ctx.waitUntil.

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
async function ask(env, messages, max)
```

#### Description

This async function attempts to call an external chat completion API using information from the env object (API key, base URL, and model).

If the HTTP request succeeds and a message content is returned it returns an object containing the text under response and the API usage; if the request fails or required env values are missing it falls back to calling env.AI.run with a hard-coded model identifier and the same messages and max_tokens parameter.


Returns either an object {response: text, usage: usageObject} when the HTTP API call succeeds and produces a choice, or the result of env.AI.run(...) as the fallback.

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
function toolErr(m, s = 400)
```

#### Description

Creates a new Error object using m as the message and then adds a numeric status property set to s (defaulting to 400) to that Error object before returning it.

m is the error message used to construct the Error; s is a numeric status code that defaults to 400 and is assigned as the status property on the returned Error.

Returns the Error instance augmented with a status property whose value is s.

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
async function mcp(server, pick, makeArgs)
```

#### Description

Connects to a server using a custom MCP JSON-RPC over HTTP, initializes a session, finds a tool whose name matches the provided regular expression, calls that tool with arguments produced by makeArgs, and returns the tool call's text output.

It handles session IDs, timeouts, and parses either a single JSON response or an event-stream style response split into messages.


Resolves to a string composed by concatenating all text-type content elements from the selected tool call result; throws on errors or if the output is empty.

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
function webUrl(s)
```

#### Description

Attempts to construct a URL from the input string, automatically adding "https://" if no scheme is present, and performs a series of validity checks (scheme must be http or https, no credentials, hostname contains a dot, hostname not purely numeric, not an IPv6-literal form, and not ending with .local, .internal, or .localhost).

If all checks pass it returns the URL's href, otherwise it returns null.


Returns the URL's normalized href string when parsing and validation succeed, or null when parsing fails or any validation check fails.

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
async function useTool(env, user, content)
```

#### Description

Parses a slash-command in content for three supported tool kinds (/web, /docs, /wiki), validates and prepares a corresponding external tool request, enforces per-user and global usage limits via token consumption, invokes the selected tool, handles errors by throwing localized toolErr messages with appropriate HTTP-like codes, and returns the original (truncated) content augmented with a labeled read-only excerpt of the tool's result.

Returns a string consisting of up to the first 1000 characters of the original content followed by a labeled marker and up to 8000 characters of the tool output; on validation, quota, or tool failures it throws errors via toolErr (with different messages and status codes).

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
function pwaRoute(path)
```

#### Description

Checks the provided path string and returns a corresponding Response for known PWA assets: if path is "/manifest.webmanifest" it returns a JSON Response of MANIFEST; if path is "/sw.js" it returns a JavaScript Response built from SW; if the path exists as a key in ICONS it decodes the base64 PNG and returns an image Response.

If none of those cases match, it returns null.


Returns a Response object with appropriate body and headers for the matched asset (manifest JSON, service-worker JavaScript, or PNG image) or null if the path is not handled.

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
