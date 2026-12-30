<!-- METADATA: {"source_path": "worker.js", "source_sha": "a9b0beff02b95f6584ddab1b0164730a57808fd5", "extraction_quality": "structural", "model": "gpt-5-mini", "generated_at": "2026-12-30T17:30:29Z", "doc_type": "file"} -->
<details>
<summary>Documentation Metadata (click to expand)</summary>

```json
{
  "doc_type": "file_overview",
  "file_path": "worker.js",
  "source_hash": "2d1861ce750adcc16abd07c3ff08f44ef824c8b98f8625eb3f1e3387a2c1101f",
  "last_updated": "2026-12-30T17:30:29.546585+00:00",
  "git_sha": "a9b0beff02b95f6584ddab1b0164730a57808fd5",
  "tokens_used": 27495,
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

This file implements a collection of utility routines and HTTP route handlers for web service functionality, centered on session management, persistence, and integrations. It contains helpers for constructing HTTP Responses (json, go, htmlPage), cookie handling, and date utilities, together with higher-level async routines that interact with a SQLite database for sessions, usage tracking, memories, approvals, and tokens. The module also provides integration helpers for OAuth flows, GitHub App authentication and API requests, Telegram webhook handling, and an AI chat completion proxy, plus encryption helpers for storing and loading tokens.

## Dependencies

No dependencies identified.

## 📁 Directory

This file is at the root of the repository. View the [directory index](./README.md) to see all files in this module.

## Architecture Notes

- Extensive use of async functions for I/O-bound operations (database access, network requests).
- Centralized database interactions using a SQLite DB referenced via env.DB and schema-initialization guards (e.g., memInit, apInit).
- Integration-focused helpers that perform cryptographic operations (AES-GCM) and token lifecycle management (saveToken, loadToken, githubAppToken).
- Route handler functions that combine request validation, session enforcement, rate-limiting, and database updates to implement UI and API endpoints.

## What This File Does

- Create and return HTTP Responses for JSON payloads, redirects, and complete HTML pages.
- Manage user session lookup from cookies and the database and enforce per-user usage quotas via used, take, and add operations.
- Initialize and operate on application-specific SQLite schemas for memories, events, approvals, and tokens (memInit, apInit, saveToken, loadToken).
- Coordinate external integrations including OAuth flows, GitHub App token exchange and API requests, Telegram webhook and bot command handling, and sending chat completion requests to an AI provider.
- Implement application routes for repository operations, memory UI/API, approvals UI/API, admin endpoints, and Telegram setup/webhook handling which enforce authentication, rate limits, and action workflows.


---

## Functions and Classes


### json

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function json(d, s = 200)
```

#### Description

Creates an HTTP Response whose body is the JSON serialization of the provided data and sets the response status and cache-control header.

It calls Response.json with the given data, a status code (default 200), and a cache-control header of "no-store".


Returns the Response object produced by Response.json configured with the provided data, the specified status code, and the "cache-control: no-store" header.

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

Creates a new Date, converts it to an ISO-formatted string, and returns the first 10 characters which represent the date portion in YYYY-MM-DD format.

Returns a string in the 'YYYY-MM-DD' format for the current date (taken from the Date's toISOString output, i.e., in UTC).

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

Reads the Cookie header from the provided request object, searches for a cookie with the name given by n using a regular expression, and returns the cookie's value if found.

It uses req.headers.get("cookie") or an empty string, matches the pattern (?:^|; )name=([^;]*), and returns the first capture group.


Returns the cookie's value as a string if a matching cookie is found, or undefined if no match exists.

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

Returns a single string suitable for a Set-Cookie header that sets a cookie with the given name and value and includes cookie attributes Path=/, HttpOnly, Secure, SameSite=Lax and a Max-Age set from the age parameter.

The function constructs the string by concatenating the inputs and the fixed attributes.


n is the cookie name, v is the cookie value, and age is used as the Max-Age attribute (typically seconds).

Returns the constructed cookie string (e.g. "name=value; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=age").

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

Creates an HTTP redirect Response that points to the URL provided in the 'to' argument.

It sets a Location header with that URL and appends any provided cookie strings as Set-Cookie headers on the response, using HTTP status 302.


Returns a Response object with status 302 and headers containing the Location header set to the 'to' value and one or more Set-Cookie headers for each entry in the cookies array.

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

Reads a cookie named "zs" from the incoming request, and if present computes its SHA and queries the provided database for a session row whose hash matches the SHA, whose expiration is in the future, and whose uid starts with "github:".

If the cookie is missing the function immediately returns null; otherwise it returns the first matching session record from the database.


req is the incoming request object used to read cookies; env is an environment object that must provide a DB interface with a prepare(...).bind(...).first() chain and a sha function is awaited on the cookie value.

Returns the first matching session row (with uid and name) from the sessions table, or null if the cookie is missing (or no row is found depending on the DB behavior).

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

Queries the database for the 'used' value in the 'usage' table for the given uid and the current day, and returns that value or 0 if no matching row exists.

env is an execution environment object that provides a DB property with a prepare(...) method; id is the uid value used to bind to the query's first parameter.

Returns the retrieved 'used' field (typically a number) for the matching row, or 0 if no row was found.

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

Ensures there is a usage row for the given id and current day, then atomically attempts to increase the stored used value by n only if the new value would not exceed limit.

It returns true when the update actually increments the stored value and false otherwise.


env is an object providing a DB with prepare/run methods; id is the uid used in the usage table; n is the amount to add to used; limit is the maximum allowed value for used after the addition.

Returns a boolean: true if the UPDATE changed a row (the increment succeeded), false if no change was made (the increment would have exceeded the limit or the row did not match).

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

Prepares and executes an SQL UPDATE that increments the used column for a usage row matching uid and the current day.

The update sets used to MAX(0, used + n) to ensure the stored value does not go below zero, binding the provided values and running the statement against env.DB.


Returns the result of env.DB.prepare(...).bind(...).run() (the value returned by the database driver's run() call).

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

Handles an OAuth login flow for a specified provider name: if initial call (back falsy) it constructs the provider authorization URL, sets a state cookie, and redirects the user to start authorization.

On callback (back truthy) it validates the state, exchanges the code for an access token, fetches the user, creates a session row in the DB, optionally saves the provider token, cleans up expired sessions/tokens, and sets session cookies before redirecting to the site root or an error page on failure.


Returns Response objects produced by helper go(...) calls or an immediate HTTP Response on missing provider configuration; effectively it issues redirects or error responses for the OAuth flow.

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
async function saveToken(env, hash, token)
```

#### Description

Generates a 12-byte random IV, encrypts the provided token with AES-GCM using a key obtained from aes(env), and stores the base64-encoded IV and ciphertext in a SQLite table named "tokens" under the given hash.

The function also ensures the tokens table exists before inserting the record.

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

Queries env.DB for a row in the tokens table matching the provided hash, and if found decrypts the stored data using AES-GCM with the stored IV and a key obtained from aes(env), then decodes and returns the resulting plaintext string.

If no row is found for the hash, it returns null.


env is an execution environment object used to access env.DB and passed to aes(env) to obtain the decryption key; hash is the lookup value used in the SQL WHERE clause.

Returns the decrypted plaintext as a string, or null if no matching token row is found.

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

Constructs a GitHub App JWT from environment values (app id, installation id, and private key), signs it with the provided private key, exchanges the JWT for an installation access token via the GitHub API, and returns that token.

It validates required env values, handles PEM parsing (including PKCS#1 to PKCS#8 wrapping for RSA keys), and throws errors when data is missing or the token request fails.


env is an object expected to contain GITHUB_APP_ID, GITHUB_APP_INSTALLATION_ID, and GITHUB_APP_PRIVATE_KEY as strings; these are read from env to build and sign the JWT.

Resolves to the installation access token string returned by GitHub on success.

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

Constructs a TLV encoded byte sequence by producing a new Uint8Array containing the tag byte, the length encoded in short or long form, and the raw value bytes.

Length is encoded as a single byte if value.length < 128, otherwise in BER long-form with a leading byte 0x80|numLengthBytes followed by the length bytes in big-endian order.

Returns a Uint8Array containing [tag, length bytes..., value bytes...] representing the TLV encoding.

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

Takes any number of array-like byte chunks, allocates a new Uint8Array sized to the total length of all chunks, copies each chunk into that buffer in order, and returns the concatenated result.

parts is a variadic list of input chunks (objects with length and compatible with Uint8Array.prototype.set, typically Uint8Array instances) which will be concatenated in the order provided.

Returns a new Uint8Array containing the bytes of all input parts concatenated sequentially.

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

Sends an authenticated HTTP request to the GitHub API at https://api.github.com plus the given path using fetch, with the provided HTTP method, Bearer token, JSON body (if any), and specific headers.

It throws an Error when the response is not ok and otherwise returns null for 204 No Content responses or the parsed JSON body for other successful responses.


Returns null when the response status is 204, otherwise returns the response body parsed as JSON; if the response is not ok it throws an Error object that includes a status property.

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

Handles repository-related HTTP routes for a GitHub App-backed web service: serves an HTML page at /repo, enforces GitHub App configuration and user session, rate-limits per-user repo requests, reads or modifies files in the specified repository (restricted to ira7al/Zmili), can fetch a file's contents, queue or create a branch and open a pull request with one or multiple file changes, and returns JSON error or result objects for each outcome.

It validates inputs, checks origins for POSTs, enforces size and path restrictions, creates a branch and commits files when approving a PR, and cleans up the branch if the PR creation fails.


Asynchronously returns HTTP Responses encoded as JSON objects or HTML Responses (for the /repo page), containing either error information, file content, pending/approval URLs, or the created pull request URL.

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

Asynchronously ensures that two SQLite tables exist on the provided database: a 'memories' table and an 'events' table.

It first skips work if the database is already marked ready, otherwise it runs two CREATE TABLE IF NOT EXISTS statements and then marks the database as ready.


env is expected to be an object containing a DB property that exposes a prepare(query).run() API for executing SQL statements; the function uses env.DB to prepare and run the table-creation queries.

As an async function it returns a Promise that resolves when the table creation and ready marking are complete (no explicit return value, i.e. resolves to undefined).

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

Initializes memory for the given env, then attempts to insert a new row into env.DB's events table with columns uid, kind, info, and at.

The info value is converted to a string and truncated to 300 characters, at is set to the current timestamp, and any errors are caught and logged to the console.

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

This async function initializes memory with memInit(env), queries up to 20 most recent rows' text for the given uid from a memories table, and if any rows are returned builds and returns a single string consisting of a fixed Arabic prefix plus a JSON array of the texts (truncated to 3000 characters).

If no rows are found or an error occurs, it returns an empty string.


Returns a string: either the Arabic prefix followed by a JSON-stringified array of the retrieved text values (truncated to 3000 chars) or an empty string on no results or error.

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

Handles HTTP requests for the /memory UI and the /memory/api endpoint.

It serves an HTML page for GET /memory, enforces session and origin checks, initializes memory storage, and implements GET to list a user's memories and recent events, POST to add a new memory with length and content validations and rate limits, and DELETE to remove a memory belonging to the user.


Returns HTTP Responses (either the raw HTML Response for /memory or JSON-style responses created via a json(...) helper) appropriate to the request path and result.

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

Initializes a database schema for approvals on the provided environment's DB.

If the environment's DB has not already been initialized (tracked by apReady), it runs a CREATE TABLE IF NOT EXISTS statement to ensure an approvals table with columns id, uid, payload, status, and at exists, then marks that DB as initialized in apReady.


env is expected to be an object that exposes a DB property implementing prepare(sql).run() (i.e., a prepared-statement API); the function uses env.DB as the key checked in the apReady set.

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

Initializes the environment, removes approval records older than 24 hours, checks how many pending approvals the given uid has, and if fewer than 5 inserts a new pending approval record with the provided payload and current timestamp.

If the uid already has 5 or more pending approvals the function does not insert and returns false; otherwise it inserts and returns true.


Returns a boolean: false if the uid already has 5 or more pending approvals and no new record was inserted; true if a new pending approval record was inserted.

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

Constructs and returns an HTTP Response whose body is a full HTML document.

The HTML document is configured for Arabic (rtl) layout, includes provided title and body content, inlines CSS, a return link and heading, an empty <p id="e"> and <div id="l">, and embeds a small script that exposes helper functions and then injects the provided script code.


Returns a new Response object containing the generated HTML string and headers setting content-type to text/html;charset=utf-8 and x-frame-options to DENY.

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

Handles HTTP requests for the approvals UI and API.

For /approvals it returns an HTML page; for /approvals/api it authenticates the user, lists pending approvals on GET, and on POST atomically claims and either rejects or executes an approval (calling repoRoute to perform the approved action) while updating the approvals database and returning the appropriate JSON/response.


Returns HTTP responses (JSON error or data responses or an HTML page) produced by helper functions or the repoRoute call; when approving, it returns the response from repoRoute and updates the approval status accordingly.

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

Handles HTTP requests to two admin-related paths.

If the URL path is "/admin" it returns an HTML admin page with a password input and embedded ADM_JS; if the path is "/admin/api" it enforces an API key from env and then initializes application and memory state and returns a JSON object with several administrative statistics queried from the database.


Returns HTTP responses produced by helper functions: an HTML page for "/admin", a 404 JSON error for other non-API paths, a 401 JSON error when the x-api-key is missing or incorrect, or a JSON object with numeric stats when the API key is valid.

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

Handles an incoming Telegram chat message: parses the text (splitting multiline input to dispatch supported commands line-by-line), implements command handling for /start, /remember and /memory, enforces simple content and quota checks, consults and uses stored memories and recent chat history, invokes external tools and a completion service to generate a reply, records the exchange in a database, and sends the reply back to the Telegram chat.

It also logs events and updates usage counters and local history entries.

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

This async route handler enforces that a Telegram bot token is configured, exposes a /telegram/setup endpoint to register a webhook with Telegram, and handles POSTs to /telegram/webhook.

It verifies the telegram secret token header, parses incoming update JSON, ignores non-private or non-text messages, prevents duplicate processing using a DB INSERT OR IGNORE keyed by update_id, and dispatches an asynchronous reply via tgReply (using ctx.waitUntil when available). It returns appropriate JSON error or success responses and logs or reports failures when webhook setup or processing fails.


The function returns JSON responses (via a json(...) helper) with HTTP status codes for success or various error conditions, typically objects like {ok:true} or {error:...}.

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

This asynchronous function sends a chat completion request using credentials in env: if env.AI_API_KEY, env.AI_BASE_URL, and env.AI_MODEL are present it POSTs to the provider's /chat/completions endpoint with the provided messages and max token limit, parses the JSON response, and if a textual choice is present returns an object containing the text and usage.

If that attempt fails (or the required env values are missing) it falls back to calling env.AI.run with a hard-coded model identifier and the same messages and max_tokens parameter.


Returns either an object of the form {response: <text>, usage: <usage object>} when the HTTP request succeeds and yields a choice, or whatever value env.AI.run(...) returns as the fallback.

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

Creates a new Error object whose message is set to the provided m and then attaches a numeric status property set to s.

It uses Object.assign to add {status: s} onto the Error instance and returns that augmented Error.


Returns the Error instance with its message set to m and an added status property equal to s.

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

Connects to an MCP (JSON-RPC-like) server at the provided URL, performs an initialization handshake, lists available tools, selects a tool whose name matches the provided regular expression, calls that tool with arguments produced by makeArgs, and returns the textual content produced by the tool.

It also manages a session id, enforces a 25s timeout, and treats server event-stream responses as possibly multi-part JSON messages.


server is the URL of the MCP endpoint to POST requests to; pick is a RegExp used to choose a tool by name from the server's tools list; makeArgs is a function that receives the tool's input property names and should return the arguments object to pass when calling the selected tool.

Returns a string composed by concatenating all 'text' type content items from the tool call result, or throws an Error if the tool is missing, the call produces no text, or the server reports an error.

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

Attempts to parse the input string as an HTTPS or HTTP URL (if the string does not start with a scheme it prepends https://) and performs several validation checks on the resulting URL.

If the URL passes protocol, credential, hostname and disallowed-hostname checks, the function returns the normalized href string; otherwise it returns null.


s is the input string to be interpreted as a web address; the function treats it as a URL and will prepend "https://" if no scheme is present.

Returns the URL's href string when the parsed URL uses http or https, has no username/password, has a hostname containing a dot and not purely numeric, does not start with '[' and does not end with .local, .internal, or .localhost; otherwise returns null.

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

Parses a command string in content for three supported tool prefixes (/web, /docs, /wiki), validates arguments, enforces per-user and global rate limits by consuming tokens, invokes the appropriate external helper to fetch read-only data, and returns the original content (truncated) followed by a labeled snippet of the fetched external result.

The function throws specific tool error messages and HTTP-like status codes when validation, rate limits, or external tool calls fail.


env is an environment object providing BROWSER and token-taking helpers; user is an optional user object whose uid is used for per-user rate limiting; content is the command string to parse (must start with /web, /docs, or /wiki and include the required arguments).

Returns a single string consisting of up to the first 1000 characters of the original content, a separator and label, and up to 8000 characters of the external tool's result.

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

Given a request path string, this function returns a Response for certain PWA-related assets: it serves a JSON manifest at "/manifest.webmanifest", a JavaScript service worker at "/sw.js", and base64-decoded PNG icons for any path present in the ICONS object; if the path does not match any of these cases it returns null.

Returns a Response object with appropriate content-type and cache-control headers for matched paths, or null when the path is not handled.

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
