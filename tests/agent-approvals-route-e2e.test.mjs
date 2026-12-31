import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";

const ownerUid = "github:360656783";
const otherUid = "github:999999999";
const ownerApproval = "00000000-0000-4000-8000-000000000011";
const otherApproval = "00000000-0000-4000-8000-000000000022";

function makeDb() {
  const calls = [];
  const approvals = [
    { approval_id: ownerApproval, user_id: ownerUid, run_id: "owner-run", tool_name: "memory.save", status: "pending", created_at: 10, expires_at: Date.now() + 60_000 },
    { approval_id: otherApproval, user_id: otherUid, run_id: "other-run", tool_name: "memory.save", status: "pending", created_at: 11, expires_at: Date.now() + 60_000 },
  ];
  return {
    calls,
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        async run() {
          calls.push({ method: "run", sql, params });
          return { meta: { changes: 0 } };
        },
        async first() {
          calls.push({ method: "first", sql, params });
          if (sql.includes("FROM sessions")) return { uid: ownerUid, name: "owner" };
          if (sql.includes("FROM agent_approvals WHERE approval_id=? AND user_id=?")) {
            return approvals.find((row) => row.approval_id === params[0] && row.user_id === params[1]) || null;
          }
          return null;
        },
        async all() {
          calls.push({ method: "all", sql, params });
          if (sql.includes("FROM agent_approvals")) {
            return { results: approvals.filter((row) => row.user_id === params[0] && row.status === "pending").map((row) => ({
              approvalId: row.approval_id, runId: row.run_id, tool: row.tool_name,
              status: row.status, createdAt: row.created_at, expiresAt: row.expires_at,
            })) };
          }
          return { results: [] };
        },
      };
    },
    async batch(statements) {
      calls.push({ method: "batch", statements });
      return statements.map(() => ({ meta: { changes: 0 } }));
    },
  };
}

function request(path, method = "GET", body) {
  return new Request("https://zmili.irahal.online" + path, {
    method,
    headers: {
      cookie: "zs=synthetic-owner-session",
      ...(body ? { "content-type": "application/json" } : {}),
      ...(method !== "GET" ? { origin: "https://zmili.irahal.online" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

test("authenticated Agent approvals route lists only the current user's pending approvals", async () => {
  const DB = makeDb();
  const response = await worker.fetch(request("/agent/approvals"), { DB }, {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.deepEqual(body.items.map((item) => item.approvalId), [ownerApproval]);
  assert.equal(body.items[0].runId, "owner-run");
  const query = DB.calls.find((call) => call.method === "all" && call.sql.includes("FROM agent_approvals"));
  assert.match(query.sql, /WHERE user_id=\?/);
  assert.equal(query.params[0], ownerUid);
});

test("authenticated user cannot decide another user's approval", async () => {
  const DB = makeDb();
  const response = await worker.fetch(
    request("/agent/approvals/" + otherApproval, "POST", { action: "approve" }),
    { DB },
    {},
  );
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: false, error: "الموافقة غير موجودة" });
  const lookup = DB.calls.find((call) => call.method === "first" && call.sql.includes("FROM agent_approvals WHERE approval_id=?"));
  assert.deepEqual(lookup.params, [otherApproval, ownerUid]);
  assert.equal(DB.calls.some((call) => call.method === "batch"), false);
  assert.equal(DB.calls.some((call) => call.sql?.includes("FROM agent_runs")), false);
});
