import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  listAgentRuns,
  listAgentApprovals,
  decideAgentApproval,
  cancelAgentRun,
} from "../agent-runtime.js";

function makeDb({ runs = [], approvals = [], batchChanges = [1, 1, 1, 1] } = {}) {
  const calls = [];
  const db = {
    calls,
    prepare(sql) {
      let params = [];
      return {
        get sql() { return sql; },
        get params() { return params; },
        bind(...values) {
          params = values;
          return this;
        },
        async run() {
          calls.push({ method: "run", sql, params });
          if (sql.includes("UPDATE agent_runs SET cancel_requested=1")) {
            return { meta: { changes: 1 } };
          }
          return { meta: { changes: 0 } };
        },
        async first() {
          calls.push({ method: "first", sql, params });
          if (sql.includes("FROM agent_approvals")) {
            return approvals.find((row) => row.approval_id === params[0] && row.user_id === params[1]) || null;
          }
          if (sql.includes("FROM agent_runs")) {
            return runs.find((row) => row.run_id === params[0] && row.user_id === params[1]) || null;
          }
          return null;
        },
        async all() {
          calls.push({ method: "all", sql, params });
          if (sql.includes("FROM agent_runs")) {
            const rows = sql.includes("WHERE run_id=?")
              ? runs.filter((row) => row.run_id === params[0] && row.user_id === params[1])
              : runs.filter((row) => row.user_id === params[0]);
            return { results: rows };
          }
          if (sql.includes("FROM agent_approvals")) {
            return { results: approvals.filter((row) => row.user_id === params[0] && row.status === "pending") };
          }
          return { results: [] };
        },
      };
    },
    async batch(statements) {
      calls.push({ method: "batch", statements: statements.map((statement) => ({
        sql: statement.sql,
        params: statement.params,
      })) });
      return statements.map((_, index) => ({ meta: { changes: batchChanges[index] ?? 1 } }));
    },
  };
  return db;
}

const seededRuns = [
  { run_id: "run-alice", user_id: "alice", status: "running", channel: "web", goal: "Alice private task" },
  { run_id: "run-bob", user_id: "bob", status: "running", channel: "web", goal: "Bob private task" },
];
const seededApprovals = [
  { approval_id: "approval-alice", run_id: "run-alice", user_id: "alice", status: "pending", expires_at: Date.now() + 60000 },
  { approval_id: "approval-bob", run_id: "run-bob", user_id: "bob", status: "pending", expires_at: Date.now() + 60000 },
];

test("run history is scoped to the authenticated user", async () => {
  const DB = makeDb({ runs: seededRuns });
  const rows = await listAgentRuns({ DB }, "bob");
  assert.deepEqual(rows.map((row) => row.run_id), ["run-bob"]);
  const query = DB.calls.find((call) => call.method === "all" && call.sql.includes("FROM agent_runs"));
  assert.match(query.sql, /WHERE user_id=\?/);
  assert.equal(query.params[0], "bob");
});

test("a user cannot fetch another user's run by ID", async () => {
  const DB = makeDb({ runs: seededRuns });
  assert.equal(await listAgentRuns({ DB }, "bob", "run-alice"), null);
  const query = DB.calls.find((call) => call.method === "first" && call.sql.includes("FROM agent_runs"));
  assert.match(query.sql, /run_id=\? AND user_id=\?/);
  assert.deepEqual(query.params, ["run-alice", "bob"]);
});

test("pending approvals are scoped to the authenticated user", async () => {
  const DB = makeDb({ approvals: seededApprovals });
  const rows = await listAgentApprovals({ DB }, "bob");
  assert.deepEqual(rows.map((row) => row.approval_id), ["approval-bob"]);
  const query = DB.calls.find((call) => call.method === "all" && call.sql.includes("FROM agent_approvals"));
  assert.match(query.sql, /WHERE user_id=\?/);
  assert.equal(query.params[0], "bob");
});

test("a user cannot approve another user's approval", async () => {
  const DB = makeDb({ runs: seededRuns, approvals: seededApprovals });
  const result = await decideAgentApproval({ DB }, "bob", "approval-alice", "approve");
  assert.equal(result.ok, false);
  assert.match(result.error, /غير موجودة/);
  assert.equal(DB.calls.some((call) => call.sql.includes("UPDATE agent_approvals")), false);
});

test("approval side effects are gated by the preceding D1 write", async () => {
  const note = "مراجعة خطة المشروع";
  const payload = JSON.stringify({ note });
  const approval = {
    approval_id: "approval-bob",
    run_id: "run-bob",
    user_id: "bob",
    tool_name: "memory.save",
    payload_json: payload,
    payload_hash: createHash("sha256").update(payload).digest("hex"),
    status: "pending",
    expires_at: Date.now() + 60000,
  };
  const run = { run_id: "run-bob", user_id: "bob", status: "waiting_approval", cancel_requested: 0 };
  const DB = makeDb({ runs: [run], approvals: [approval] });
  const result = await decideAgentApproval({ DB }, "bob", "approval-bob", "approve");
  assert.deepEqual(result, { ok: true, status: "approved" });

  const batch = DB.calls.find((call) => call.method === "batch");
  assert.ok(batch);
  assert.equal(batch.statements.length, 4);
  assert.match(batch.statements[0].sql, /UPDATE agent_approvals.*status=\x27pending\x27/);
  assert.match(batch.statements[1].sql, /INSERT INTO memories.*WHERE changes\(\)=1/);
  assert.match(batch.statements[2].sql, /UPDATE agent_runs.*AND changes\(\)=1/);
  assert.match(batch.statements[3].sql, /INSERT INTO audit_events.*WHERE changes\(\)=1/);
});

test("a replayed approval cannot repeat side effects after the pending-state compare-and-set loses", async () => {
  const payload = JSON.stringify({ note: "مراجعة خطة المشروع" });
  const approval = {
    approval_id: "approval-bob",
    run_id: "run-bob",
    user_id: "bob",
    tool_name: "memory.save",
    payload_json: payload,
    payload_hash: createHash("sha256").update(payload).digest("hex"),
    status: "pending",
    expires_at: Date.now() + 60000,
  };
  const run = { run_id: "run-bob", user_id: "bob", status: "waiting_approval", cancel_requested: 0 };
  const DB = makeDb({ runs: [run], approvals: [approval], batchChanges: [0, 0, 0, 0] });
  const result = await decideAgentApproval({ DB }, "bob", "approval-bob", "approve");
  assert.deepEqual(result, { ok: false, error: "الموافقة انتهت أو أُلغيت أو وصلت الذاكرة للحد الأقصى" });
  const batch = DB.calls.find((call) => call.method === "batch");
  assert.ok(batch);
  assert.match(batch.statements[0].sql, /status=\x27pending\x27.*expires_at>=\?/);
  assert.match(batch.statements[1].sql, /WHERE changes\(\)=1/);
  assert.match(batch.statements[2].sql, /AND changes\(\)=1/);
  assert.match(batch.statements[3].sql, /WHERE changes\(\)=1/);
});

test("a user cannot cancel another user's run", async () => {
  const DB = makeDb({ runs: seededRuns, approvals: seededApprovals });
  const result = await cancelAgentRun({ DB }, "bob", "run-alice");
  assert.equal(result.ok, false);
  assert.match(result.error, /غير موجودة/);
  assert.equal(DB.calls.some((call) => call.sql.includes("UPDATE agent_runs SET cancel_requested=1")), false);
});

test("the owner can cancel their own run", async () => {
  const DB = makeDb({ runs: seededRuns, approvals: seededApprovals });
  const result = await cancelAgentRun({ DB }, "bob", "run-bob");
  assert.equal(result.ok, true);
  assert.equal(result.status, "cancelled");
  const batch = DB.calls.find((call) => call.method === "batch");
  assert.ok(batch, "cancellation, approval invalidation, and audit should share one D1 batch");
  assert.equal(batch.statements.length, 3);
  const update = batch.statements[0];
  assert.match(update.sql, /run_id=\? AND user_id=\?/);
  assert.deepEqual(update.params.slice(1, 3), ["run-bob", "bob"]);
  assert.match(batch.statements[1].sql, /INSERT INTO audit_events.*SELECT.*WHERE changes\(\)=1/);
  assert.match(batch.statements[2].sql, /user_id=\?.*status='pending'/);
  assert.deepEqual(batch.statements[2].params.slice(1, 3), ["run-bob", "bob"]);
});
