import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import worker from "../worker.js";

const hash = (value) => createHash("sha256").update(value).digest("hex");

function fakeDb({ sessionRow = null } = {}) {
  const state = { sessionRow, inserts: [], deletes: [], statements: [] };
  return {
    state,
    prepare(sql) {
      return {
        bind(...params) {
          return {
            async first() {
              state.statements.push({ sql, params, method: "first" });
              if (sql.startsWith("SELECT uid,name FROM sessions")) {
                const [sessionHash, now] = params;
                const row = state.sessionRow;
                if (row && row.hash === sessionHash && row.expires > now && row.uid.startsWith("github:")) {
                  return { uid: row.uid, name: row.name };
                }
                return null;
              }
              if (sql.startsWith("SELECT used FROM usage")) return { used: 0 };
              return null;
            },
            async run() {
              state.statements.push({ sql, params, method: "run" });
              if (sql.startsWith("INSERT INTO sessions")) {
                const [sessionHash, uid, name, expires] = params;
                state.inserts.push({ hash: sessionHash, uid, name, expires });
                state.sessionRow = { hash: sessionHash, uid, name, expires };
              }
              if (sql.startsWith("DELETE FROM sessions WHERE hash=?")) state.deletes.push(params[0]);
              return { meta: { changes: 1 } };
            },
          };
        },
      };
    },
  };
}

test("GitHub OAuth start creates a short-lived HttpOnly state cookie", async () => {
  const response = await worker.fetch(
    new Request("https://zmili.irahal.online/login/github"),
    { GITHUB_CLIENT_ID: "synthetic-client", GITHUB_CLIENT_SECRET: "synthetic-secret" },
    {},
  );
  assert.equal(response.status, 302);
  assert.match(response.headers.get("location") || "", /^https:\/\/github\.com\/login\/oauth\/authorize/);
  const cookie = response.headers.get("set-cookie") || "";
  assert.ok(cookie.includes("zo="));
  assert.ok(cookie.includes("HttpOnly"));
  assert.ok(cookie.includes("Secure"));
  assert.ok(cookie.includes("SameSite=Lax"));
  assert.ok(cookie.includes("Max-Age=600"));
});

test("GitHub OAuth callback rejects a mismatched state before token exchange", async () => {
  const originalFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => { called = true; throw new Error("network should not be called"); };
  try {
    const response = await worker.fetch(
      new Request("https://zmili.irahal.online/callback/github?code=synthetic-code&state=attacker-state", {
        headers: { cookie: "zo=expected-state" },
      }),
      { GITHUB_CLIENT_ID: "synthetic-client", GITHUB_CLIENT_SECRET: "synthetic-secret" },
      {},
    );
    assert.equal(response.status, 302);
    assert.match(response.headers.get("location") || "", /reason=state_mismatch/);
    assert.equal(called, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("GitHub OAuth callback stores a hashed session and sets secure session cookies", async () => {
  const originalFetch = globalThis.fetch;
  const db = fakeDb();
  const calls = [];
  globalThis.fetch = async (input) => {
    const url = String(input);
    calls.push(url);
    if (url.includes("/login/oauth/access_token")) {
      return new Response(JSON.stringify({ access_token: "synthetic-access-token" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    if (url === "https://api.github.com/user") {
      return new Response(JSON.stringify({ id: 123456, login: "synthetic-user" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    throw new Error("unexpected URL " + url);
  };
  try {
    const before = Date.now();
    const response = await worker.fetch(
      new Request("https://zmili.irahal.online/callback/github?code=synthetic-code&state=valid-state", {
        headers: { cookie: "zo=valid-state" },
      }),
      { GITHUB_CLIENT_ID: "synthetic-client", GITHUB_CLIENT_SECRET: "synthetic-secret", DB: db },
      {},
    );
    assert.equal(response.status, 302);
    assert.equal(calls.length, 2);
    assert.equal(db.state.inserts.length, 1);
    const stored = db.state.inserts[0];
    assert.equal(stored.uid, "github:123456");
    assert.equal(stored.name, "synthetic-user");
    assert.equal(stored.hash.length, 64);
    assert.ok(stored.expires >= before + 30 * 24 * 60 * 60 * 1000 - 5000);
    const cookie = response.headers.get("set-cookie") || "";
    assert.ok(cookie.includes("zs="));
    assert.ok(cookie.includes("zo="));
    assert.ok(cookie.includes("HttpOnly"));
    assert.ok(cookie.includes("Secure"));
    assert.ok(cookie.includes("SameSite=Lax"));
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("expired or non-GitHub sessions are rejected by /me", async () => {
  const expired = fakeDb({ sessionRow: { hash: hash("expired"), uid: "github:123", name: "expired", expires: Date.now() - 1000 } });
  const response = await worker.fetch(
    new Request("https://zmili.irahal.online/me", { headers: { cookie: "zs=expired" } }),
    { DB: expired },
    {},
  );
  assert.deepEqual(await response.json(), {});

  const wrongProvider = fakeDb({ sessionRow: { hash: hash("wrong-provider"), uid: "gitlab:123", name: "wrong", expires: Date.now() + 60000 } });
  const other = await worker.fetch(
    new Request("https://zmili.irahal.online/me", { headers: { cookie: "zs=wrong-provider" } }),
    { DB: wrongProvider },
    {},
  );
  assert.deepEqual(await other.json(), {});
});

test("logout rejects GET without invalidating the session", async () => {
  const db = fakeDb();
  const response = await worker.fetch(
    new Request("https://zmili.irahal.online/logout", { headers: { cookie: "zs=logout-session" } }),
    { DB: db },
    {},
  );
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("allow"), "POST");
  assert.deepEqual(db.state.deletes, []);
});

test("logout rejects cross-origin POST without invalidating the session", async () => {
  const db = fakeDb();
  const response = await worker.fetch(
    new Request("https://zmili.irahal.online/logout", {
      method: "POST",
      headers: { cookie: "zs=logout-session", origin: "https://attacker.example" },
    }),
    { DB: db },
    {},
  );
  assert.equal(response.status, 403);
  assert.deepEqual(db.state.deletes, []);
});

test("same-origin POST logout invalidates the hashed session and clears the cookie", async () => {
  const db = fakeDb();
  const response = await worker.fetch(
    new Request("https://zmili.irahal.online/logout", {
      method: "POST",
      headers: { cookie: "zs=logout-session", origin: "https://zmili.irahal.online" },
    }),
    { DB: db },
    {},
  );
  assert.equal(response.status, 302);
  assert.equal(db.state.deletes[0], hash("logout-session"));
  assert.ok((response.headers.get("set-cookie") || "").includes("zs="));
  assert.ok((response.headers.get("set-cookie") || "").includes("Max-Age=0"));
});
