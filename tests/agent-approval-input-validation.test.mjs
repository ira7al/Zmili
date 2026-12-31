import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";

const ownerUid = "github:360656783";
const approvalId = "00000000-0000-4000-8000-000000000011";

function makeDb() {
  const calls = [];
  return {
    calls,
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        async first() {
          calls.push({ method: "first", sql, params });
          if (sql.includes("FROM sessions")) return { uid: ownerUid, name: "owner" };
          return null;
        },
        async all() {
          calls.push({ method: "all", sql, params });
          return { results: [] };
        },
        async run() {
          calls.push({ method: "run", sql, params });
          return { meta: { changes: 0 } };
        },
      };
    },
    async batch(statements) {
      calls.push({ method: "batch", statements });
      return statements.map(() => ({ meta: { changes: 0 } }));
    },
  };
}

function postRequest(body, raw = false) {
  return new Request("https://zmili.irahal.online/agent/approvals/" + approvalId, {
    method: "POST",
    headers: {
      cookie: "zs=synthetic-owner-session",
      origin: "https://zmili.irahal.online",
      "content-type": "application/json",
    },
    body: raw ? body : JSON.stringify(body),
  });
}

test("approval decision rejects unsupported actions before approval lookup or writes", async () => {
  const DB = makeDb();
  const response = await worker.fetch(postRequest({ action: "delete" }), { DB }, {});

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: "قرار غير صالح" });
  assert.equal(DB.calls.some((call) => call.sql?.includes("agent_approvals")), false);
  assert.equal(DB.calls.some((call) => call.method === "batch"), false);
});

test("approval decision rejects malformed JSON before approval lookup or writes", async () => {
  const DB = makeDb();
  const response = await worker.fetch(postRequest("{", true), { DB }, {});

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: "طلب غير صالح" });
  assert.equal(DB.calls.some((call) => call.sql?.includes("agent_approvals")), false);
  assert.equal(DB.calls.some((call) => call.method === "batch"), false);
});
