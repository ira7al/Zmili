<!-- METADATA: {"source_path": "worker.js", "source_sha": "830930247e63d8ae89990be4709156ca002d1809", "extraction_quality": "structural", "model": "gpt-5-mini", "generated_at": "2026-12-30T17:55:11Z", "doc_type": "file"} -->
<details>
<summary>Documentation Metadata (click to expand)</summary>

```json
{
  "doc_type": "file_overview",
  "file_path": "worker.js",
  "source_hash": "c663afaa82eb7a446d91a29e8fa7fe516ff21d48abe0ba932c94fa63e769d5ec",
  "last_updated": "2026-12-30T17:55:11.113235+00:00",
  "git_sha": "830930247e63d8ae89990be4709156ca002d1809",
  "tokens_used": 27315,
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

This JavaScript module implements a collection of HTTP helpers, authentication/session management, rate-limiting and usage tracking, and integrations with external services such as GitHub and Telegram. It provides utilities for creating JSON and HTML HTTP Responses, reading and setting cookies, performing redirects, and wrapping OAuth flows. The file also contains functions for persisting and retrieving encrypted tokens, generating GitHub App installation tokens, and performing authenticated GitHub API requests.

Beyond transport and auth helpers, the module manages per-user usage accounting (reading and updating daily usage rows), initializes and interacts with several SQLite-backed feature areas (memories, approvals, token storage), and implements higher-level routes and handlers: repository file access, memory storing/recall, approvals processing, admin endpoints, Telegram webhook handling, and AI/chat interactions (ask, mcp). Many operations are implemented as async functions that combine DB queries, external HTTP calls, cryptography, and application-level business logic such as rate limits, approval queues, and event logging.

## Dependencies

No dependencies identified.

## 📁 Directory

This file is at the root of the repository. View the [directory index](./README.md) to see all files in this module.

## Architecture Notes

- Extensive use of async functions for IO-bound operations (database access, external HTTP calls, crypto).
- Centralized SQLite database interactions and schema initialization helpers for multiple feature areas.
- Separation of small HTTP helper utilities (json, htmlPage, cookie, setC, go) from higher-level route handlers.
- Use of cryptography for token encryption/decryption and JWT creation for GitHub App authentication.
- Integration points for external services (GitHub API, Telegram, AI completion endpoint) with dedicated helper functions.

## What This File Does

- Create and return HTTP Responses for JSON and HTML content, manage cookie parsing and cookie-setting headers, and perform HTTP redirects.
- Manage user sessions by validating session cookies against stored session hashes in the database and enforcing session constraints.
- Track and enforce per-user daily usage quotas via database queries and conditional updates (used, take, add).
- Handle OAuth flows, encrypt and persist tokens, generate GitHub App installation tokens, and make authenticated GitHub API requests.
- Initialize and operate SQLite-backed features: memory storage and recall, approvals queueing and processing, event logging, repository file access, Telegram webhook handling, and AI/chat integrations (ask, mcp).


---

## Functions and Classes


### json

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function json(d, s = 200)
```

#### Description

Creates an HTTP Response by serializing the given data as JSON and setting the response status and a no-store cache-control header.

It calls Response.json with the provided data and options to produce the response.


d is the value to be serialized into the JSON response body; s is an optional HTTP status code defaulting to 200.

Returns the Response object produced by Response.json with the provided data, status, and headers.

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

Creates a new Date for the current time, converts it to an ISO 8601 string, and returns the first 10 characters of that string.

The returned value is the current date in YYYY-MM-DD format.


Returns a string containing the current date in ISO format truncated to YYYY-MM-DD (e.g., "2026-12-30").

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

Reads the Cookie header from the given request object, searches for a cookie with the name provided by n, and returns that cookie's value.

It builds a regular expression that matches the cookie name at the start or after a "; " separator and captures the value up to the next semicolon.


Returns the matched cookie value as a string, or undefined if the cookie is not present.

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

Constructs and returns a single string representing an HTTP cookie setting with the given name, value, and maximum age.

The string includes Path=/, HttpOnly, Secure, SameSite=Lax, and Max-Age set to the provided age.


Returns a string in the format "name=value; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=age" where name, value, and age are taken from the n, v, and age arguments.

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

Creates an HTTP redirect Response with a Location header set to the provided 'to' value and optional Set-Cookie headers.

For each string in the cookies array it appends a 'set-cookie' header, and returns a Response with status 302 and no body.


to is the target URL or location value placed into the Location header; cookies is an array of strings each appended as a separate 'set-cookie' header.

Returns a Response object with a null body, HTTP status 302, and headers containing Location and any provided Set-Cookie entries.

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

Reads a cookie named "zs" from the incoming request, and if present queries the provided DB for a session whose stored hash matches the SHA of that cookie, has not expired, and whose uid begins with "github:".

If the cookie is missing the function immediately returns null.


req is the incoming request object used to read a cookie; env is an environment object expected to provide DB (with prepare(...).bind(...).first()) and a sha function used to hash the cookie value.

Returns the first matching session row (uid and name) from the database, or null/undefined if no cookie is present or no matching session is found.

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

This async function queries the environment's database for the "used" value in the "usage" table for the current day and the provided id, and returns that value or 0 if no row was found.

It prepares the SQL SELECT, binds the id and the result of day(), executes .first(), and extracts the used field.


env is expected to provide a DB object with a prepare method; id is the uid value used to filter the usage table. No other parameters are used.

Returns the numeric r.used field from the found row, or 0 if no row was returned.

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

Ensures there is a usage row for the given id and current day, then attempts to add n to the used value for that id/day only if the new used would not exceed limit; it returns whether the update actually applied.

env is an object providing a DB property used to run prepared statements; id is the uid used in the usage table; n is the amount to add to the used column; limit is the maximum allowed used value for the day.

Returns a boolean: true if the UPDATE incremented the used value (i.e., the addition stayed within the limit), false otherwise.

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

Prepares and executes an SQL UPDATE on env.DB to increment the used column in the usage table by n for the row matching uid=id and the current day (obtained by calling day()).

The new used value is constrained to be at least 0 via MAX(0, used + ?).


Returns the result of running the prepared statement (the value returned by .run() on the bound statement).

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

Handles an OAuth login flow for a named provider: if called without the 'back' flag it initiates authorization by redirecting the client to the provider's auth URL with a generated state stored in a cookie; if called as a callback (back truthy) it validates the state, exchanges the authorization code for an access token, fetches the user info, creates a server session record (and optionally stores the provider token), cleans up expired sessions/tokens, and returns redirects or error responses according to success or failure.

All parameters are positional: req is the incoming request, env holds environment/config values (including provider credentials, DB, and optional TOKEN_KEY), url is the current URL object, name selects the configured provider, and back is a flag indicating whether this invocation is the OAuth callback step.

Returns a Response (usually a redirect via go(...) or an error Response) to drive the client through the OAuth flow or report failures.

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

Generates a random 12-byte AES-GCM IV, encrypts the provided token string with an AES key obtained from aes(env), and stores the resulting ciphertext and IV (both base64-encoded) together with the given hash into a SQLite table named tokens (creating the table if it does not exist).

env is used to obtain the AES key (via aes(env)) and to access the database (env.DB). hash is stored as the primary key for the row, and token is the plaintext string that is encrypted before storage.

As an async function with no explicit return, it resolves when the insert completes and does not return a value (undefined).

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

Fetches a row from env.DB by the provided hash, and if found decrypts the stored data using AES-GCM with the stored IV and an AES key obtained from aes(env).

The decrypted bytes are decoded as UTF-8 text and returned; if no row is found, the function returns null.


Asynchronously returns the decrypted UTF-8 string when a matching row exists, or null if no row was found.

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

Generates a GitHub App installation access token by reading required values from the provided env object, constructing a JWT signed with the app's private key, calling GitHub's Installations API, and returning the issued installation token.

It also handles both PKCS#8 and PEM-encoded RSA private key formats when importing the signing key and validates presence of required environment values.


env should provide GITHUB_APP_ID, GITHUB_APP_INSTALLATION_ID, and GITHUB_APP_PRIVATE_KEY (PEM or PKCS#8 base64) as strings; the function throws an error if any are missing.

Returns a Promise that resolves to the GitHub installation access token string obtained from the API.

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

Builds a TLV-encoded byte sequence by prefixing a provided tag byte with the length of the value (using short form if length < 128, otherwise long form with leading 0x80|numLengthBytes) and then the value bytes.

It returns a new Uint8Array containing [tag, length bytes..., value bytes...].


tag is expected to be a numeric tag byte; value is an array-like object with a length property and iterable byte elements (e.g., Uint8Array).

Returns a Uint8Array that concatenates the tag byte, the encoded length bytes, and the bytes from value.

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

Creates a new Uint8Array whose length is the sum of the lengths of all provided parts, copies each input part into that buffer in order, and returns the resulting concatenated Uint8Array.

parts is a variadic list of array-like objects that have a length property and can be copied into a Uint8Array (e.g., Uint8Array or other typed arrays).

Returns a single Uint8Array containing the bytes of each input part concatenated in the same order as provided.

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

Performs an authenticated HTTP request to the GitHub API by calling fetch on https://api.github.com plus the provided path, sending the given HTTP method, authorization Bearer token, a fixed user-agent, and JSON body when provided.

If the response status is not OK it throws an Error containing the HTTP status (message text is in Arabic).


Returns null when the response status is 204, otherwise returns the response body parsed as JSON; on non-ok responses it throws an Error with a status property.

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

Handles HTTP requests for reading and updating files in a specific GitHub repository (ira7al/Zmili).

It verifies GitHub App credentials and user session, rate-limits per-user repo requests, serves a repository HTML page, returns file contents, and either queues multi-file pull request submissions for approval or creates a branch and PR directly using the GitHub App token, handling various validation and error cases.


req is the incoming Request, env holds environment bindings (including GitHub App credentials and helper bindings), url is the request URL object used for routing and origin checks, and approved is a boolean that determines whether multi-file changes should be queued for approval (when false) or applied immediately by creating a branch and PR (when true).

Asynchronously returns HTTP Responses (JSON or HTML) indicating success or detailed error states: file content payloads, pending-approval notices, PR URLs, or error messages with appropriate status codes.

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

Initializes database schema for a provided environment DB: if the DB has not been initialized (checked via ready.has(env.DB)), it executes two CREATE TABLE IF NOT EXISTS statements to ensure a 'memories' table (id, uid, text, at) and an 'events' table (id, uid, kind, info, at) exist, awaiting each prepared statement, and then marks the DB as ready by adding it to the ready set.

env is an object expected to expose a DB property used to prepare and run SQL statements; the function uses env.DB in its initialization logic.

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

Initializes memory for the given env, then inserts a new row into the events table with the provided uid, kind, a stringified and truncated info value (up to 300 characters), and the current timestamp (Date.now()).

If any error occurs during initialization or insertion, it logs the error message to the console prefixed with "log".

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

Initializes memory access for the given environment, queries up to 20 most recent rows from a 'memories' table for the provided uid, extracts their text fields, and returns a single string that prefixes an Arabic label and then a JSON array of those text values truncated to 3000 characters.

If no rows are found or an error occurs, it returns an empty string.


Returns a string containing an Arabic label followed by a JSON-stringified array of the retrieved text values truncated to 3000 characters, or an empty string when there are no results or on error.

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

Handles requests for two routes: "/memory" and "/memory/api".

It serves an HTML page for "/memory", and for "/memory/api" it enforces authentication, optional origin checks for non-GET methods, initializes memory storage, and implements GET (list memories and recent events), POST (validate and insert a new memory with limits and content checks), and DELETE (remove a memory) behaviors, returning JSON error or success responses.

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

Ensures a SQLite (or compatible) approvals table exists for the provided database and records that the database has been initialized to avoid repeating the setup.

If the database has already been initialized (tracked via apReady), the function returns immediately; otherwise it creates the approvals table with the specified columns and marks the DB as ready in apReady.


env is an object expected to contain a DB property that provides a prepare(sql).run() interface (a database connection).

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

Initializes the environment, purges approvals older than 24 hours, checks how many pending approvals exist for the given uid, and if fewer than 5 inserts a new pending approval row with the provided payload and current timestamp.

If the user already has 5 or more pending approvals the function does not insert and returns false.


Returns true when a new pending approval row was inserted, or false when the insertion was skipped because the user already has 5 or more pending approvals.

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

Constructs and returns an HTTP Response whose body is a complete HTML document (doctype, html element with lang="ar" and dir="rtl").

The generated page includes the provided title (used in the <title> and an <h2>), the provided body HTML inserted into the document, a small embedded stylesheet, an anchor back link, placeholder elements (a <p id="e"> and a <div id="l">), and an inline <script> that defines simple DOM helper functions and then inserts the provided script code.


All three parameters are string values: title is inserted into the document <title> and displayed in an <h2>, body is placed into the page HTML where the content should appear, and script is appended inside the page's inline <script> after helper function definitions.

Returns a new Response object whose body is the generated HTML string and whose headers include content-type set to text/html;charset=utf-8 and x-frame-options set to DENY.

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

Handles HTTP requests for the approvals endpoint.

It serves an HTML page at /approvals, exposes a JSON API at /approvals/api that lists pending approvals for the authenticated user (GET), and processes approval or rejection actions (POST) by claiming a pending approval, invoking a repoRoute to perform the approval, updating the approvals status, and returning appropriate JSON errors or results.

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

Handles incoming admin-related HTTP requests.

If the request path is "/admin" it returns an HTML admin page with a password form and embedded ADM_JS; if the path is "/admin/api" it enforces an API key header, initializes application and memory state, queries several aggregated counts from the database, and returns those counts as a JSON object; for other paths it returns a 404 JSON error and if the API key is missing or incorrect it returns a 401 JSON error.


Returns either an HTML page or JSON responses: a 404 JSON error for unknown paths, a 401 JSON error for missing/invalid API key on the API endpoint, or a JSON object with several database-derived numeric metrics when the /admin/api request is authorized.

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

Handles an incoming Telegram chat reply: it prepares and sends a response via Telegram, processes special commands (/start, /remember, /memory and other tool-related commands), manages per-user memory notes and conversation history, enriches the user text with tools, enforces token/quota limits, queries an assistant (ask) for a reply, logs events and persists the exchange to a database.

The function also splits multi-line pasted input to dispatch supported commands line-by-line, validates and stores short notes, and returns localized Arabic user-facing messages for status and errors.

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

Handles incoming HTTP requests related to a Telegram bot: it provides a setup endpoint to register a webhook with Telegram, validates and processes webhook POSTs from Telegram for private chat text messages, de-duplicates updates using a DB insert, and dispatches message handling asynchronously.

It also enforces a secret token check and returns appropriate JSON error or success responses.


Returns JSON HTTP responses with appropriate status codes (e.g., 200/502/503/404/401/400) describing success or specific error conditions.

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

Sends a chat completion request to an external AI endpoint using environment configuration when API key, base URL, and model are present, returning the model's text and usage if successful.

If those environment variables are missing or the fetch attempt fails, it falls back to calling env.AI.run with a specific model identifier and the provided messages and token limit.


On success with the external endpoint it returns an object {response: <text>, usage: <usage>} from the parsed JSON; otherwise it returns whatever env.AI.run(...) returns (the fallback call's result).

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

Creates a new Error object using the provided message and then attaches a numeric status property to that Error.

The status property defaults to 400 when not supplied.


Returns the Error instance augmented with a status property set to the provided status number (default 400).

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

This async function performs a short-lived JSON-RPC exchange with a remote MCP (MCP protocol) server: it initializes a session, discovers a tool whose name matches the provided regular expression, calls that tool with generated arguments, collects text outputs from the tool response, and returns the concatenated text.

It also handles session IDs, a 25s abort timeout, and basic error checks for HTTP and MCP-level errors.


server is the URL of the MCP server to contact; pick is a RegExp used to choose a tool by name from the server's tools list; makeArgs is a function that receives the tool's input property names (array of strings) and returns the arguments object to pass to the tools/call request.

Returns a single string made by joining the tool response's text-type content items with newlines, or throws on errors or if the output is empty.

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

Attempts to parse the input s as a web URL, prepending "https://" if the input lacks an http/https scheme.

It returns the URL's href only if the parsed URL uses the http or https protocol and its hostname passes several safety checks (no username or password, contains a dot, is not purely numeric/dotted, does not start with '[' and does not end with .local, .internal, or .localhost); otherwise it returns null.


Returns the URL's normalized href string when the input is a valid http/https URL that passes the hostname and credential checks, or null on failure.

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

Parses a command string in content that starts with /web, /docs, or /wiki and runs a corresponding external tool action (fetch a web page via a browser, search Cloudflare docs, or query a DeepWiki repo).

It enforces simple argument validation, checks for an available in-process browser when needed, applies user- and global-rate limits via take(), executes the selected tool, and returns the original content with a prefixed note and a slice of the tool's result appended.


env is an environment object used to access services like env.BROWSER and rate-limit counters; user is an optional user object whose uid is used to apply per-user rate limits; content is the command string to parse and execute.

Returns a string consisting of the original content (truncated to 1000 chars) followed by a labeled note and a truncated slice of the external tool's result (up to 8000 chars).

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

Given a request path, the function returns an appropriate Response object for PWA assets: it serves a JSON manifest at "/manifest.webmanifest", the service worker script at "/sw.js", or a PNG icon when the path matches a key in the ICONS object.

If none of those conditions match, it returns null.


path is the requested path string used to decide which asset to return (manifest, service worker, or an icon key in ICONS).

Returns a Response object containing the requested asset with appropriate Content-Type and Cache-Control headers, or null if the path is not handled.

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
