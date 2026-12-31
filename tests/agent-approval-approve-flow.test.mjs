import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { decideAgentApproval } from "../agent-runtime.js";

const userId = "github:360656783";
const approvalId = "00000000-0000-4000-8000-000000000033";
const runId = "00000000-0000-4000-8000-000000000044";
const note = "راجع خطة المشروع غدًا";
const payload = JSON.stringify({ note });

function makeDb() {
  const calls = [];
  const approval = {
    approval_id: approvalId,
    user_id: userId,
    run_id: runId,
    tool_name: "memory.save",
    payload_json: payload,
    payload_hash: createHash("sha256").update(payload).digest("hex"),
    status: "pending",
    expires_at: Date.now() + 60_000,
  };
  return {
    calls,
    prepare(sql) {
      let params = [];
      const statement = {
        sql,
        bind(...values) { params = values; return this; },
        get params() { return params; },
        async run() {
          calls.push({ method: "run", sql, params });
          return { meta: { changes: 0 } };
        },
        async first() {
          calls.push({ method: "first", sql, params });
          if (sql.includes("SELECT * FROM agent_approvals")) return approval;
          if (sql.includes("SELECT status,cancel_requested FROM agent_runs")) {
            return { status: "waiting_approval", cancel_requested: 0 };
          }
          return null;
        },
        async all() { return { results: [] }; },
      };
      return statement;
    },
    async batch(statements) {
      calls.push({ method: "batch", statements });
      return statements.map(() => ({ meta: { changes: 1 } }));
    },
  };
}

test("owner approval validates the proposal and queues scoped memory, run and audit writes", async () => {
  const DB = makeDb();
  const result = await decideAgentApproval({ DB }, userId, approvalId, "approve");

  assert.deepEqual(result, { ok: true, status: "approved" });
  const batch = DB.calls.find((call) => call.method === "batch");
  assert.ok(batch);
  assert.equal(batch.statements.length, 4);

  const [approvalUpdate, memoryInsert, runUpdate, auditInsert] = batch.statements;
  assert.match(approvalUpdate.sql, /UPDATE agent_approvals/);
  assert.match(approvalUpdate.sql, /user_id=\?/);
  assert.match(approvalUpdate.sql, /status='pending'/);
  assert.deepEqual(approvalUpdate.params.slice(1, 3), [approvalId, userId]);

  assert.match(memoryInsert.sql, /INSERT INTO memories/);
  assert.match(memoryInsert.sql, /WHERE changes\(\)=1/);
  assert.deepEqual(memoryInsert.params.slice(0, 2), [userId, note]);

  assert.match(runUpdate.sql, /UPDATE agent_runs/);
  assert.match(runUpdate.sql, /user_id=\?/);
  assert.deepEqual(runUpdate.params.slice(1, 3), [runId, userId]);

  assert.match(auditInsert.sql, /INSERT INTO audit_events/);
  assert.match(auditInsert.sql, /WHERE changes\(\)=1/);
  assert.deepEqual(auditInsert.params.slice(0, 3), [userId, runId, "approval.approved"]);
});
