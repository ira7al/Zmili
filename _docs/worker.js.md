<!-- METADATA: {"source_path": "worker.js", "source_sha": "bbe738651dc7ff14f9dc640b018f7e31d42faba3", "extraction_quality": "structural", "model": "gpt-5-mini", "generated_at": "2026-12-30T17:09:46Z", "doc_type": "file"} -->
<details>
<summary>Documentation Metadata (click to expand)</summary>

```json
{
  "doc_type": "file_overview",
  "file_path": "worker.js",
  "source_hash": "2d1861ce750adcc16abd07c3ff08f44ef824c8b98f8625eb3f1e3387a2c1101f",
  "last_updated": "2026-12-30T17:09:46.557520+00:00",
  "git_sha": "bbe738651dc7ff14f9dc640b018f7e31d42faba3",
  "tokens_used": 27241,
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

This JavaScript module implements a collection of HTTP and application-level utilities and route handlers for an application worker. It provides small helpers for producing JSON and HTML HTTP Responses, cookie parsing and cookie header construction, and redirect responses. The file contains a number of async routines that manage sessions, per-user usage accounting, token encryption/storage, OAuth flows, and integrations with external services such as GitHub and a chat/AI completion endpoint. It also implements higher-level route handlers and features including repository file access for a GitHub App installation, a simple memories/events store and recall API, an approvals queue with an administrative interface, and Telegram webhook handling and reply generation.

## Dependencies

No dependencies identified.

## 📁 Directory

This file is at the root of the repository. View the [directory index](./README.md) to see all files in this module.

## Architecture Notes

- Extensive use of async functions for I/O-bound work (database queries, HTTP requests, encryption).
- Database-backed state accessed through env.DB with prepared SQL statements and initialization guard checks.
- HTTP-focused utilities and route handlers that build Response/Headers objects and enforce auth/quotas.
- Use of cryptographic primitives for token encryption (AES-GCM) and JWT signing for service integrations.

## What This File Does

- Create HTTP Responses and pages: json for JSON responses, htmlPage for full HTML pages, and go for redirects.
- Manage cookies and session lookups: cookie to extract cookie values, setC to build Set-Cookie strings, and session to validate sessions against the database.
- Track and enforce per-user usage and quotas: day, used, take and add interact with a usage table to read and conditionally increment daily counters.
- Handle OAuth and token lifecycle: oauth initiates and completes provider flows, while saveToken and loadToken encrypt, store, and retrieve tokens in the database.
- Integrate with GitHub and repository access: githubAppToken, gh, and repoRoute provide GitHub App authentication, API calls, and a repository-based HTTP route for file access.
- Provide memory and approval workflows: memInit, logEvent, recall and memoryRoute manage memories and events; apInit, queuePR and approvalRoute manage approval records and their UI/API.
- Process Telegram interactions and AI requests: telegramRoute validates and receives webhooks and tgReply generates replies, while ask forwards chat messages to a configured AI completion endpoint.


---

## Functions and Classes


### json

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
function json(d, s = 200)
```

#### Description

Creates and returns an HTTP Response whose body is the JSON serialization of the provided data, using the given HTTP status and a Cache-Control header set to "no-store".

It calls Response.json with the data and an options object including status and headers.


Returns the Response produced by Response.json, with the response body containing the JSON-serialized `d`, the HTTP status set to `s`, and the "cache-control: no-store" header.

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

Creates a new Date for the current time, converts it to an ISO 8601 string, and returns the first 10 characters of that string representing the current date in YYYY-MM-DD form.

Returns a string containing the current date in ISO format as YYYY-MM-DD.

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

Extracts the value of a cookie named n from the request-like object req by reading req.headers.get("cookie") and using a regular expression to find the cookie's value.

It returns the first capture group from the match (the cookie's value) or undefined if the cookie is not present.


Returns the cookie value string for the named cookie or undefined if no matching cookie is found.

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

Creates and returns a Set-Cookie header value string by concatenating the provided name, value, and Max-Age with fixed cookie attributes.

The resulting string includes Path=/, HttpOnly, Secure, and SameSite=Lax attributes.


Returns the constructed cookie string in the form "name=value; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=age".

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

Creates an HTTP redirect Response with status 302 using the provided destination and optional cookies.

It constructs Headers with a Location header set to the given 'to' value and appends each string in the 'cookies' array as a separate Set-Cookie header.


Returns a new Response object with status 302 and headers containing Location set to the 'to' value and one Set-Cookie header for each entry in the 'cookies' array.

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

Reads a cookie named "zs" from the incoming request, and if present computes its SHA hash and queries the database for a session row whose hash matches and whose expires timestamp is in the future, limited to sessions whose uid begins with "github:".

If the cookie is missing the function returns null; otherwise it returns the first matching database row (uid and name) or null if no row matches.


Returns the first matching session row (an object with uid and name) or null.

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

Queries the database for the 'used' value in the 'usage' table for the current day and the provided user id.

It prepares and executes a statement bound with id and the result of day(), then returns the found 'used' value or 0 if no row exists.


Returns the numeric 'used' field from the matching row, or 0 when no matching row is found.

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

Ensures there is a usage row for the current day for the given id, then attempts to increment that day's used counter by n only if the new value would not exceed the provided limit.

It returns true when the conditional increment was applied (i.e. the used value was increased), and false otherwise.


env is an object providing a DB property with prepare/bind/run methods; id is the user identifier used as uid in the usage table; n is the amount to add to the used counter; limit is the maximum allowed used value for the day.

Returns a boolean: true if the database UPDATE changed a row (the increment was applied), false if no change occurred (the increment would have exceeded the limit).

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

Prepares and executes an SQL UPDATE that increments the used column in the usage table by n (but never below 0) for the row matching uid = id and day = day().

The statement is prepared on env.DB, the parameters n, id and the result of day() are bound, and the prepared statement is run.


env is expected to provide a DB object with a prepare method; id is used as the uid parameter in the WHERE clause; n is the numeric delta added to the used column (the update uses MAX(0, used + n) to prevent negative values).

Returns the value produced by calling .run() on the prepared statement (the execution result of the SQL update).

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

Performs an OAuth login flow for a provider identified by name: when called without back it generates a provider authorization URL, sets a state cookie, and redirects the user; when called as the callback (back truthy) it validates the state, exchanges the code for an access token, fetches the user, creates a session record in the database (and optionally stores the access token), cleans expired sessions/tokens, and sets cookies to complete login or returns an error redirect on failure.

Returns HTTP Response/redirect values produced by helper functions (e.g., go and setC) or plain Response error messages when the provider is not configured or the OAuth flow fails.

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

Generates a random 12-byte IV, encrypts the provided token string with AES-GCM using a key obtained from aes(env), base64-encodes the IV and ciphertext, ensures a SQLite table named 'tokens' exists, and inserts a row with the given hash, the base64 IV, and the base64 ciphertext.

This async function does not return a value (it resolves to undefined after completing the database operations).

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

Queries a database for a row in the tokens table matching the provided hash, and if found decrypts the stored data using AES-GCM with the stored IV and an AES key obtained via aes(env), returning the decrypted plaintext as a string.

If no row is found for the hash, it returns null.


env is an object used to access a DB (env.DB) and to obtain an AES key via aes(env); hash is the token hash used to look up the row in the tokens table.

Returns the decrypted token data as a UTF-8 string, or null if no matching row is found.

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

Generates a GitHub App installation access token by reading app credentials from the provided env object, building and signing a JWT with the app private key, calling GitHub's installation access_tokens endpoint, and returning the token.

It also validates presence of required environment values and throws errors on missing data or failed requests.


env is expected to provide GITHUB_APP_ID, GITHUB_APP_INSTALLATION_ID, and GITHUB_APP_PRIVATE_KEY (PEM) as properties; these are read as strings and are required.

Returns the installation access token string obtained from the GitHub API.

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

Constructs a TLV encoded byte sequence.

It computes the length encoding using short form for lengths under 128 and multi-byte long form (with leading 0x80 | length-of-length) for lengths 128 and above, then returns a Uint8Array concatenating the tag, the encoded length bytes, and the provided value bytes.

tag is a single byte value for the TLV tag; value is an array-like object with a .length and iterable contents (e.g., a Uint8Array) representing the value bytes.

Returns a Uint8Array containing [tag, ...lengthBytes, ...value].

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

Takes any number of Uint8Array arguments and concatenates them into a single Uint8Array.

It allocates a new Uint8Array sized to the sum of input lengths, copies each input in order, and returns the combined array.


Returns a new Uint8Array containing all input arrays copied sequentially.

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

Sends an HTTP request to the GitHub API at the given path using the provided bearer token.

It sets Authorization, User-Agent ("zameely"), and Accept headers, JSON-stringifies the body when present, throws an Error if the response status is not OK, and returns parsed JSON or null for a 204 response.


Resolves to null when the response status is 204, otherwise resolves to the response body parsed as JSON; rejects by throwing an Error containing an Arabic message and the HTTP status for non-ok responses.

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

Handles repository-related HTTP requests for a specific GitHub App and repository.

It serves a static /repo HTML page, enforces GitHub session and app configuration, rate-limits users, reads file contents from the repository, validates inputs, and either queues changes for approval or creates a branch, commits files and opens a pull request on ira7al/Zmili, returning appropriate JSON or Response objects and HTTP error codes for failures.


req is the incoming Request, env holds environment bindings (including GitHub App credentials and KV/queues), url is the request URL, and approved is a boolean that controls whether submitted changes should be queued for approval (false) or applied immediately by creating a branch and PR (true).

Returns Response or JSON payloads (via a json helper) with success data (e.g., file content, pending flag, PR URL) or structured error messages and HTTP status codes.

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

Checks if the provided env.DB is already marked ready; if not, it runs two SQL CREATE TABLE IF NOT EXISTS statements to ensure 'memories' and 'events' tables exist, and then marks env.DB as ready to avoid reinitializing.

env is expected to be an object exposing a DB property used to prepare and run SQL statements (env.DB.prepare(q).run()).

Async function that does not return a value (resolves to undefined).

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

Initializes memory/state via memInit(env) and then inserts a row into the events database table with the given uid, kind, a stringified and truncated info (first 300 characters), and the current timestamp (Date.now()).

Any error thrown during initialization or the insert is caught and logged to console.error with the prefix "log" and the error message.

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

This async function initializes memory for the given env, selects up to 20 most recent rows' text values from a memories table for the provided uid, and returns a single string containing an Arabic prefix plus a JSON array of those text values (truncated to 3000 characters).

If no rows are found or an error occurs, it returns an empty string.


Returns a string with an Arabic label followed by a JSON-stringified array of the retrieved text values (sliced to 3000 characters), or an empty string when there are no results or on error.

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

Handle HTTP requests for the /memory UI and the /memory/api endpoint.

It serves an HTML page at /memory, enforces authentication and origin checks, initializes memory storage, and implements GET (list user memories and recent events), DELETE (remove a memory by id), and POST (add a new memory) operations with input validation and limits, returning JSON error or success responses.


As an async route handler it returns HTTP responses (either a Response with the HTML page or JSON responses produced by the json() helper) representing success or error conditions.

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

Checks a global readiness set (apReady) for env.DB and if not present, prepares and runs a SQL statement on env.DB to create an approvals table with columns (id, uid, payload, status, at) if it does not already exist, then adds env.DB to the apReady set.

If env.DB is already in apReady the function returns immediately.


env is an object expected to expose a DB property that provides a prepare(...).run() async API for executing the CREATE TABLE statement.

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

Initializes the DB connection, removes approval records older than 24 hours, checks how many pending approvals the given user currently has, and if fewer than 5 inserts a new pending approval record with the provided payload and current timestamp.

If the user already has 5 or more pending approvals the function does not insert a new record.


Resolves to true if a new pending approval row was inserted, or false if insertion was skipped because the user already has 5 or more pending approvals.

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

Creates an HTTP Response containing a complete HTML page string built from the provided title, body and script.

The generated page is RTL Arabic (lang="ar", dir="rtl"), includes basic meta tags, inline CSS, a back link, an h2 with the title, placeholders with ids 'e' and 'l', and embeds the provided script inside a <script> tag along with small helper functions.


Returns a new Response whose body is the constructed HTML and which sets content-type to text/html;charset=utf-8 and x-frame-options to DENY.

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

Handles routes under /approvals and /approvals/api: it serves an HTML approvals page, enforces session authentication, lists pending approvals for the signed-in user (GET), and processes approval or rejection actions (POST).

For POST it verifies origin, parses the action, atomically claims a pending approval record in the database to ensure a single execution, logs rejections, and for approvals forwards the stored payload to repoRoute and updates the approval status based on the result.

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

Handles requests to administrative endpoints.

If the URL path is '/admin' it returns an HTML admin page with a password input and a button; if the path is '/admin/api' it performs API-key authentication, initializes application and memory state, queries the database for several aggregated counts, and returns those counts as a JSON object; for other paths it returns a 404 JSON error, and if the API key is missing or incorrect it returns a 401 JSON error.


Returns either an HTML page or JSON responses: error objects with HTTP status codes for not-found or unauthorized cases, or a JSON object containing aggregated admin metrics when '/admin/api' succeeds.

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

Handles an incoming Telegram chat message: it processes multi-line inputs and certain commands line-by-line, manages a per-user memory store (/remember, /memory), enforces content and quota checks, invokes external tools to enrich the user text, builds a conversation context including recent history and recalled memory, queries a backend AI (ask) for a reply, updates usage counters and conversation history in the database, and sends the reply back to the Telegram chat.

The function also logs events and blocks storing sensitive strings when saving notes.


env is the runtime/environment object used for DB access, logging, and calling helper functions; chat is the Telegram chat id; text is the incoming message text to process (possibly multi-line).

As an async function it does not return a meaningful value; it performs side effects (sending messages, DB updates) and resolves when processing is complete.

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

Handles incoming HTTP requests related to a Telegram bot: it can set the bot webhook at /telegram/setup, accept webhook POSTs at /telegram/webhook, validate a secret token, parse and filter incoming private text messages, deduplicate updates using a DB INSERT OR IGNORE, and enqueue or await sending a reply via tgReply.

req is the incoming HTTP request, env exposes bindings and configuration (including TELEGRAM_BOT_TOKEN and DB), url is the request URL, and ctx is an execution context used to call waitUntil when dispatching asynchronous work.

Returns JSON HTTP responses (via the json helper) with status codes and bodies indicating success or specific error conditions (e.g., 200/ok, 401 unauthorized, 402/503/502 for setup or token issues, 404 for not found, 400 for bad request).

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

Sends the provided chat messages to an AI chat completion endpoint when env.AI_API_KEY, env.AI_BASE_URL, and env.AI_MODEL are present; it POSTs a request to the configured base URL and returns the model's text and usage if successful.

If those environment properties are missing or the HTTP request fails, it falls back to calling env.AI.run with a specific Llama model and the same messages and token limit.


Returns an object with {response: <text>, usage: <usageObject>} when the HTTP call succeeds, otherwise returns whatever value env.AI.run(...) produces.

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

Creates a new Error object with the provided message and attaches a numeric status property to it by assigning the status value onto the Error instance.

m is the error message; s is a numeric status code that defaults to 400 if not provided.

Returns an Error object (new Error(m)) that has an added property status set to s.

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

Performs a sequence of MCP (JSON-RPC over HTTP) calls to a server: it initializes a session, lists available tools, finds a tool whose name matches the provided predicate, calls that tool with arguments produced by makeArgs, and collects textual output from the tool call.

It enforces a 25s request timeout and propagates MCP errors or missing results as exceptions.


server is the URL to POST MCP requests to; pick is a predicate (used via pick.test) applied to tool.name to select a tool; makeArgs is a function that receives the tool input property names (array of strings) and returns the arguments object to send in the tools/call request.

Resolves to a single string composed of the tool call's textual content (joined by newlines); throws on errors, missing tool, or empty output.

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

Attempts to parse the input as an HTTP or HTTPS URL (prepending "https://" if the input lacks a scheme), then validates the resulting URL against several checks: scheme must be http or https, no username or password, hostname must contain a dot and not be only digits or an IPv6 literal, and must not end with .local, .internal, or .localhost.

If all checks pass, it returns the URL's href; otherwise it returns null.


s: the input string to be interpreted as a URL (may be a full URL or a hostname/host that will be prefixed with "https://" if no scheme is present).

Returns the canonical URL string (u.href) when parsing and validation succeed, or null when parsing fails or any validation check fails.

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

Parses a message string (content) for a leading /web, /docs, or /wiki command, prepares and executes the corresponding external lookup (browser markdown fetch, Cloudflare docs search, or DeepWiki query), enforces per-user and global tool rate limits, and returns a combined string containing the original content plus a labeled snippet of the external result.

If the content does not match a supported command the function returns null, and various error conditions throw specific toolErr errors.


env is used to access external services and helpers (e.g. env.BROWSER and rate-limit counters via take); user, if provided, supplies a uid used for per-user rate limiting; content is the input string that must start with /web, /docs, or /wiki followed by arguments.

Returns either null when the content doesn't match a supported command, or a string that appends a labeled external result snippet to the original content (and throws on various error conditions).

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

Examines the given path string and returns a Response object for known PWA-related routes: it serves a JSON manifest for '/manifest.webmanifest', a JavaScript service worker for '/sw.js', or a PNG image for any path present in the ICONS map (decoded from base64).

If the path does not match any of those cases it returns null.


Returns a Response object with appropriate headers and content for matched routes, or null if the path is not handled.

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
