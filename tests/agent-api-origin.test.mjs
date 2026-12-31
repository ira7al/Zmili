import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";

function dbProbe() {
  const calls = [];
  return {
    calls,
    prepare(sql) {
      calls.push(sql);
      return {
        bind() { return this; },
        async first() { return null; },
        async run() { return { meta: { changes: 0 } }; },
      };
    },
  };
}

function request(path, { method = "GET", origin, cookie, body } = {}) {
  const headers = {};
  if (origin !== undefined) headers.origin = origin;
  if (cookie !== undefined) headers.cookie = cookie;
  if (body !== undefined) headers["content-type"] = "application/json";
  return new Request("https://zmili.irahal.online" + path, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

test("agent read endpoints still require an authenticated session", async () => {
  for (const path of ["/agent/runs", "/agent/approvals", "/agent/tools"]) {
    const DB = dbProbe();
    const response = await worker.fetch(request(path), { DB }, {});
    assert.equal(response.status, 401, path);
  }
});

test("cross-origin agent mutations are rejected before session or database access", async () => {
  const paths = [
    ["/agent/approvals/00000000-0000-4000-8000-000000000001", { action: "approve" }],
    ["/agent/runs/00000000-0000-4000-8000-000000000001/cancel", {}],
    ["/agent/tools/memory.search/revoke", { scope: "user" }],
  ];

  for (const [path, body] of paths) {
    const DB = dbProbe();
    const response = await worker.fetch(
      request(path, { method: "POST", origin: "https://zmili.irahal.online.attacker.example", body }),
      { DB },
      {},
    );
    assert.equal(response.status, 403, path);
    assert.deepEqual(DB.calls, [], "rejected cross-origin request must not access D1");
  }
});

test("state-changing agent requests without an Origin header fail closed", async () => {
  const DB = dbProbe();
  const response = await worker.fetch(
    request("/agent/runs/00000000-0000-4000-8000-000000000001/cancel", { method: "POST", body: {} }),
    { DB },
    {},
  );
  assert.equal(response.status, 403);
  assert.deepEqual(DB.calls, []);
});

test("same-origin agent mutation passes origin validation before authentication", async () => {
  const DB = dbProbe();
  const response = await worker.fetch(
    request("/agent/runs/00000000-0000-4000-8000-000000000001/cancel", {
      method: "POST",
      origin: "https://zmili.irahal.online",
      cookie: "zs=synthetic-session",
      body: {},
    }),
    { DB },
    {},
  );
  assert.equal(response.status, 401);
  assert.equal(DB.calls.length, 1, "same-origin request proceeds to session authentication");
});
