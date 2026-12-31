import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import worker from "./worker.js";

const digest = (value) => createHash("sha256").update(value).digest("hex");
const challenge = (value) => createHash("sha256").update(value).digest("base64url");

function makeDb() {
  const flows = new Map();
  const codes = new Map();
  const sessions = new Map();
  const memories = new Map();
  const audit = [];
  let nextMemoryId = 1;
  const calls = [];
  return {
    calls, flows, codes, sessions, memories, audit,
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        async run() {
          calls.push({ sql, params });
          if (sql.startsWith("INSERT INTO mobile_auth_flows")) {
            const [stateHash, appState, codeChallenge, redirectUri, expiresAt, createdAt] = params;
            flows.set(stateHash, { app_state: appState, code_challenge: codeChallenge, redirect_uri: redirectUri, expires_at: expiresAt, created_at: createdAt });
          } else if (sql.startsWith("DELETE FROM mobile_auth_flows WHERE state_hash=?")) {
            flows.delete(params[0]);
          } else if (sql.startsWith("DELETE FROM mobile_auth_flows WHERE expires_at<?")) {
            for (const [key, value] of flows) if (value.expires_at < params[0]) flows.delete(key);
          } else if (sql.startsWith("DELETE FROM mobile_auth_codes WHERE expires_at<?")) {
            for (const [key, value] of codes) if (value.expires_at < params[0]) codes.delete(key);
          } else if (sql.startsWith("INSERT INTO mobile_auth_codes")) {
            const [codeHash, uid, name, codeChallenge, appState, expiresAt, createdAt] = params;
            codes.set(codeHash, { uid, name, code_challenge: codeChallenge, app_state: appState, expires_at: expiresAt, created_at: createdAt });
          } else if (sql.startsWith("INSERT INTO audit_events")) {
            const [userId, runId, eventType, detailsJson, createdAt] = params;
            audit.push({ userId, runId, eventType, detailsJson, createdAt });
          } else if (sql.startsWith("INSERT INTO mobile_sessions")) {
            const [tokenHash, uid, name, expiresAt, createdAt] = params;
            sessions.set(tokenHash, { uid, name, expires_at: expiresAt, created_at: createdAt, revoked_at: null });
          } else if (sql.startsWith("UPDATE mobile_sessions SET revoked_at=?")) {
            const row = sessions.get(params[1]);
            if (row && row.revoked_at === null) { row.revoked_at = params[0]; return { meta: { changes: 1 } }; }
            return { meta: { changes: 0 } };
          } else if (sql.startsWith("INSERT INTO memories(uid,text,at)")) {
            const [uid, text, at] = params;
            const list = memories.get(uid) || [];
            list.unshift({ id: nextMemoryId++, text, at });
            memories.set(uid, list);
          }
          return { meta: { changes: 1 } };
        },
        async first() {
          calls.push({ sql, params, method: "first" });
          if (sql.startsWith("SELECT app_state,code_challenge,redirect_uri,expires_at FROM mobile_auth_flows")) {
            const row = flows.get(params[0]);
            return row && row.expires_at > params[1] ? row : null;
          }
          if (sql.startsWith("DELETE FROM mobile_auth_codes") && sql.includes("RETURNING uid,name")) {
            const [codeHash, codeChallenge, appState, now] = params;
            const row = codes.get(codeHash);
            if (!row || row.code_challenge !== codeChallenge || row.app_state !== appState || row.expires_at <= now) return null;
            codes.delete(codeHash);
            return { uid: row.uid, name: row.name };
          }
          if (sql.startsWith("SELECT uid,name,expires_at FROM mobile_sessions")) {
            const [tokenHash, now] = params;
            const row = sessions.get(tokenHash);
            return row && row.expires_at > now && row.revoked_at === null ? { uid: row.uid, name: row.name, expires_at: row.expires_at } : null;
          }
          if (sql.startsWith("SELECT COUNT(*) n FROM memories WHERE uid=?")) return { n: (memories.get(params[0]) || []).length };
          if (sql.startsWith("SELECT used FROM usage")) return { used: 0 };
          return null;
        },
        async all() {
          calls.push({ sql, params, method: "all" });
          if (sql.startsWith("SELECT COUNT(*) n FROM memories WHERE uid=?")) return { results: [{ n: (memories.get(params[0]) || []).length }] };
          if (sql.startsWith("SELECT id,text,at FROM memories WHERE uid=?")) return { results: memories.get(params[0]) || [] };
          if (sql.startsWith("SELECT kind,info,at FROM events WHERE uid=?")) return { results: [] };
          return { results: [] };
        },
      };
    },
  };
}

const makeEnv = (DB) => ({
  DB,
  GITHUB_CLIENT_ID: "synthetic-client",
  GITHUB_CLIENT_SECRET: "synthetic-secret",
  TOKEN_KEY: "",
});

async function beginMobileLogin(env, appState, verifier) {
  const redirectUri = "zmili://auth/callback";
  const response = await worker.fetch(new Request(
    "https://zmili.irahal.online/mobile/auth/start?" + new URLSearchParams({
      state: appState,
      code_challenge: challenge(verifier),
      redirect_uri: redirectUri,
    }),
  ), env, {});
  assert.equal(response.status, 302);
  const authorize = new URL(response.headers.get("location"));
  assert.equal(authorize.hostname, "github.com");
  assert.equal(authorize.searchParams.get("scope"), "read:user");
  assert.equal(authorize.searchParams.get("redirect_uri"), "https://zmili.irahal.online/callback/github");
  const oauthState = authorize.searchParams.get("state");
  const cookie = response.headers.get("set-cookie") || "";
  assert.ok(cookie.includes("HttpOnly") && cookie.includes("Secure") && cookie.includes("SameSite=Lax"));
  return { oauthState, cookieValue: cookie.match(/zm=([^;]+)/)?.[1] };
}

test("mobile PKCE OAuth exchanges a one-time code for a hashed, revocable Bearer session", async () => {
  const DB = makeDb();
  const env = makeEnv(DB);
  const appState = "app-state-0123456789-abcdefghijklmnop";
  const verifier = "verifier-0123456789-abcdefghijklmnopqrstuvwxyz-ABCDEFG";
  const originalFetch = globalThis.fetch;
  const requests = [];
  globalThis.fetch = async (input, init = {}) => {
    requests.push(String(input));
    if (String(input) === "https://github.com/login/oauth/access_token") {
      const form = new URLSearchParams(init.body);
      assert.equal(form.get("code"), "synthetic-github-code");
      assert.equal(form.get("redirect_uri"), "https://zmili.irahal.online/callback/github");
      return new Response(JSON.stringify({ access_token: "gho_synthetic_provider_token" }), { status: 200 });
    }
    if (String(input) === "https://api.github.com/user") {
      assert.equal(new Headers(init.headers).get("authorization"), "Bearer gho_synthetic_provider_token");
      return new Response(JSON.stringify({ id: 360656783, login: "synthetic-owner" }), { status: 200 });
    }
    throw new Error("Unexpected provider request: " + String(input));
  };
  try {
    const { oauthState, cookieValue } = await beginMobileLogin(env, appState, verifier);
    const callback = await worker.fetch(new Request(
      "https://zmili.irahal.online/callback/github?" + new URLSearchParams({ code: "synthetic-github-code", state: oauthState }),
      { headers: { cookie: "zm=" + cookieValue } },
    ), env, {});
    assert.equal(callback.status, 302);
    const deepLink = new URL(callback.headers.get("location"));
    assert.equal(deepLink.protocol, "zmili:");
    assert.equal(deepLink.hostname, "auth");
    assert.equal(deepLink.pathname, "/callback");
    assert.equal(deepLink.searchParams.get("state"), appState);
    const oneTimeCode = deepLink.searchParams.get("code");
    assert.ok(oneTimeCode && oneTimeCode.length >= 40);
    assert.equal(DB.codes.size, 1);

    const badExchange = await worker.fetch(new Request("https://zmili.irahal.online/mobile/auth/exchange", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: oneTimeCode, code_verifier: verifier + "wrong", state: appState }),
    }), env, {});
    assert.equal(badExchange.status, 401);
    assert.equal(DB.codes.size, 1, "wrong PKCE verifier must not consume the code");

    const exchange = await worker.fetch(new Request("https://zmili.irahal.online/mobile/auth/exchange", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: oneTimeCode, code_verifier: verifier, state: appState }),
    }), env, {});
    assert.equal(exchange.status, 201);
    const payload = await exchange.json();
    assert.equal(payload.token_type, "Bearer");
    assert.equal(payload.user.id, "github:360656783");
    assert.ok(payload.access_token);
    assert.equal(DB.codes.size, 0, "one-time code must be consumed");
    assert.equal(DB.sessions.has(digest(payload.access_token)), true);
    assert.equal(DB.sessions.has(payload.access_token), false, "raw bearer token must never be stored");
    assert.equal(DB.audit.some((event) => event.eventType === "mobile.session.created" && event.userId === "github:360656783"), true);

    const whoami = await worker.fetch(new Request("https://zmili.irahal.online/mobile/auth/me", {
      headers: { authorization: "Bearer " + payload.access_token },
    }), env, {});
    assert.equal(whoami.status, 200);
    assert.equal((await whoami.json()).user.name, "synthetic-owner");

    const replay = await worker.fetch(new Request("https://zmili.irahal.online/mobile/auth/exchange", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: oneTimeCode, code_verifier: verifier, state: appState }),
    }), env, {});
    assert.equal(replay.status, 401, "consumed one-time codes must not be replayable");

    const revoke = await worker.fetch(new Request("https://zmili.irahal.online/mobile/auth/revoke", {
      method: "POST",
      headers: { authorization: "Bearer " + payload.access_token },
    }), env, {});
    assert.equal(revoke.status, 204);
    assert.equal(DB.audit.some((event) => event.eventType === "mobile.session.revoked" && event.userId === "github:360656783"), true);
    const afterRevoke = await worker.fetch(new Request("https://zmili.irahal.online/mobile/auth/me", {
      headers: { authorization: "Bearer " + payload.access_token },
    }), env, {});
    assert.equal(afterRevoke.status, 401);
    assert.equal(requests.length, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("mobile PKCE callback rejects a mismatched browser state cookie", async () => {
  const DB = makeDb();
  const env = makeEnv(DB);
  const appState = "app-state-0123456789-abcdefghijklmnop";
  const verifier = "verifier-0123456789-abcdefghijklmnopqrstuvwxyz-ABCDEFG";
  const { oauthState } = await beginMobileLogin(env, appState, verifier);
  const originalFetch = globalThis.fetch;
  let providerCalls = 0;
  globalThis.fetch = async () => { providerCalls++; throw new Error("provider must not be called"); };
  try {
    const response = await worker.fetch(new Request(
      "https://zmili.irahal.online/callback/github?" + new URLSearchParams({ code: "synthetic-code", state: oauthState }),
      { headers: { cookie: "zm=attacker-state" } },
    ), env, {});
    assert.equal(response.status, 400);
    assert.equal(providerCalls, 0);
    assert.equal(DB.codes.size, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("mobile Bearer session can use tenant-scoped memory without browser Origin and cannot cross tenants", async () => {
  const DB = makeDb();
  const env = makeEnv(DB);
  const tokenOne = "a".repeat(43);
  const tokenTwo = "b".repeat(43);
  DB.sessions.set(digest(tokenOne), { uid: "github:one", name: "one", expires_at: Date.now() + 60000, revoked_at: null });
  DB.sessions.set(digest(tokenTwo), { uid: "github:two", name: "two", expires_at: Date.now() + 60000, revoked_at: null });

  const save = await worker.fetch(new Request("https://zmili.irahal.online/memory/api", {
    method: "POST",
    headers: { authorization: "Bearer " + tokenOne, "content-type": "application/json" },
    body: JSON.stringify({ text: "private note for account one" }),
  }), env, {});
  assert.equal(save.status, 200);

  const own = await worker.fetch(new Request("https://zmili.irahal.online/memory/api", {
    headers: { authorization: "Bearer " + tokenOne },
  }), env, {});
  assert.equal((await own.json()).memories.length, 1);

  const other = await worker.fetch(new Request("https://zmili.irahal.online/memory/api", {
    headers: { authorization: "Bearer " + tokenTwo },
  }), env, {});
  assert.equal((await other.json()).memories.length, 0);

  const nativeNullOrigin = await worker.fetch(new Request("https://zmili.irahal.online/memory/api", {
    method: "POST",
    headers: { authorization: "Bearer " + tokenOne, origin: "null", "content-type": "application/json" },
    body: JSON.stringify({ text: "native null-origin request" }),
  }), env, {});
  assert.equal(nativeNullOrigin.status, 200);

  const crossOrigin = await worker.fetch(new Request("https://zmili.irahal.online/memory/api", {
    method: "POST",
    headers: { authorization: "Bearer " + tokenOne, origin: "https://attacker.example", "content-type": "application/json" },
    body: JSON.stringify({ text: "cross-origin write must fail" }),
  }), env, {});
  assert.equal(crossOrigin.status, 403);
});
