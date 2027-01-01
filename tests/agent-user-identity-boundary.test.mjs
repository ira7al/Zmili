import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";

const ownerUid = "github:360656783";
const attackerUid = "github:999999999";
const approvalId = "00000000-0000-4000-8000-000000000022";

function makeDb() {
  const calls = [];
  return {
    calls,
    prepare(sql) {
      let params = [];
      return {
        sql,
        bind(...values) { params = values; return this; },
        async run() {
          calls.push({ method: "run", sql, params });
          return { meta: { changes: 0 } };
        },
        async first() {
          calls.push({ method: "first", sql, params });
          if (sql.startsWith("SELECT uid,name FROM sessions")) {
            return { uid: ownerUid, name: "owner" };
          }
          if (sql.includes("FROM agent_approvals WHERE approval_id=? AND user_id=?")) {
            return null;
          }
          return null;
        },
        async all() {
          calls.push({ method: "all", sql, params });
          if (sql.includes("FROM agent_runs")) {
            return { results: [{ runId: "owner-run", goal: "Owner private task" }] };
          }
          return { results: [] };
        },
      };
    },
  };
}

const sessionHeaders = {
  cookie: "zs=synthetic-owner-session",
  origin: "https://zmili.irahal.online",
};

test("agent run identity comes only from the validated session, not query or identity headers", async () => {
  const DB = makeDb();
  const response = await worker.fetch(
    new Request("https://zmili.irahal.online/agent/runs?userId=" + attackerUid, {
      headers: { ...sessionHeaders, "x-user-id": attackerUid, "x-forwarded-user": attackerUid },
    }),
    { DB },
    {},
  );
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.deepEqual(body.items.map((item) => item.runId), ["owner-run"]);
  const query = DB.calls.find((call) => call.method === "all" && call.sql.includes("FROM agent_runs"));
  assert.match(query.sql, /WHERE user_id=\?/);
  assert.equal(query.params[0], ownerUid);
  assert.notEqual(query.params[0], attackerUid);
});

test("agent approval identity comes only from the validated session, not request JSON", async () => {
  const DB = makeDb();
  const response = await worker.fetch(
    new Request("https://zmili.irahal.online/agent/approvals/" + approvalId, {
      method: "POST",
      headers: { ...sessionHeaders, "content-type": "application/json" },
      body: JSON.stringify({ action: "approve", userId: attackerUid, uid: attackerUid }),
    }),
    { DB },
    {},
  );
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: false, error: "الموافقة غير موجودة" });
  const lookup = DB.calls.find((call) => call.method === "first" && call.sql.includes("FROM agent_approvals WHERE approval_id=?"));
  assert.deepEqual(lookup.params, [approvalId, ownerUid]);
  assert.notEqual(lookup.params[1], attackerUid);
  assert.equal(DB.calls.some((call) => call.method === "batch"), false);
});
