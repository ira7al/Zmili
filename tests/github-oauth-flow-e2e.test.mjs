import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import worker from "../worker.js";

function makeDb() {
  const calls = [];
  return {
    calls,
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        async run() {
          calls.push({ sql, params });
          return { meta: { changes: 1 } };
        },
      };
    },
  };
}

function makeEnv(DB) {
  return {
    DB,
    GITHUB_CLIENT_ID: "synthetic-client-id",
    GITHUB_CLIENT_SECRET: "synthetic-client-secret",
    TOKEN_KEY: "",
  };
}

test("GitHub OAuth callback validates state, exchanges code and stores a hashed owner session", async () => {
  const DB = makeDb();
  const env = makeEnv(DB);
  const originalFetch = globalThis.fetch;
  const fetchCalls = [];
  globalThis.fetch = async (input, init = {}) => {
    const url = String(input);
    fetchCalls.push({ url, init });
    if (url === "https://github.com/login/oauth/access_token") {
      assert.equal(init.method, "POST");
      const form = new URLSearchParams(init.body);
      assert.equal(form.get("code"), "synthetic-code");
      assert.equal(form.get("client_id"), "synthetic-client-id");
      return new Response(JSON.stringify({ access_token: "gho_synthetic_access_token" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    if (url === "https://api.github.com/user") {
      assert.equal(new Headers(init.headers).get("authorization"), "Bearer gho_synthetic_access_token");
      return new Response(JSON.stringify({ id: 360656783, login: "ira7al" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    throw new Error("Unexpected OAuth fetch: " + url);
  };

  try {
    const login = await worker.fetch(new Request("https://zmili.irahal.online/login/github"), env, {});
    assert.equal(login.status, 302);
    const authorization = new URL(login.headers.get("location"));
    assert.equal(authorization.hostname, "github.com");
    assert.equal(authorization.searchParams.get("client_id"), "synthetic-client-id");
    const state = authorization.searchParams.get("state");
    assert.ok(state);
    assert.match(login.headers.get("set-cookie") || "", /zo=/);

    const callback = await worker.fetch(new Request(
      "https://zmili.irahal.online/callback/github?code=synthetic-code&state=" + encodeURIComponent(state),
      { headers: { cookie: "zo=" + state } },
    ), env, {});

    assert.equal(callback.status, 302);
    assert.equal(callback.headers.get("location"), "/");
    const cookies = callback.headers.get("set-cookie") || "";
    const sessionToken = cookies.match(/zs=([^;]+)/)?.[1];
    assert.ok(sessionToken, "a session cookie should be issued");
    assert.match(cookies, /HttpOnly/i);
    assert.match(cookies, /Secure/i);
    assert.match(cookies, /SameSite=Lax/i);

    const insert = DB.calls.find((call) => call.sql.startsWith("INSERT INTO sessions"));
    assert.ok(insert);
    assert.equal(insert.params[0], createHash("sha256").update(sessionToken).digest("hex"));
    assert.equal(insert.params[1], "github:360656783");
    assert.equal(insert.params[2], "ira7al");
    assert.ok(insert.params[3] > Date.now());
    assert.equal(fetchCalls.length, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("GitHub OAuth rejects a state mismatch before token exchange or session creation", async () => {
  const DB = makeDb();
  const originalFetch = globalThis.fetch;
  let fetchCalls = 0;
  globalThis.fetch = async () => {
    fetchCalls++;
    throw new Error("Token exchange must not run on a state mismatch");
  };
  try {
    const response = await worker.fetch(new Request(
      "https://zmili.irahal.online/callback/github?code=synthetic-code&state=attacker-state",
      { headers: { cookie: "zo=expected-state" } },
    ), makeEnv(DB), {});
    assert.equal(response.status, 302);
    assert.match(response.headers.get("location") || "", /reason=state_mismatch/);
    assert.equal(fetchCalls, 0);
    assert.equal(DB.calls.some((call) => call.sql.startsWith("INSERT INTO sessions")), false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
