import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  listAgentRuns,
  listAgentApprovals,
  decideAgentApproval,
  cancelAgentRun,
  listAgentTools,
  grantAgentTool,
  revokeAgentToolGrant,
} from "../agent-runtime.js";

function makeDb({ runs = [], approvals = [], batchChanges = null } = {}) {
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
      return statements.map((_, index) => ({ meta: { changes: batchChanges ? batchChanges[index] ?? 0 : 1 } }));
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


test("approval batch makes memory insertion and follow-up effects single-use", async () => {
  const payload = JSON.stringify({ note: "معلومة اختبار" });
  const payloadHash = createHash("sha256").update(payload).digest("hex");
  const runs = [{
    run_id: "run-save",
    user_id: "alice",
    status: "waiting_approval",
    cancel_requested: 0,
  }];
  const approvals = [{
    approval_id: "approval-save",
    run_id: "run-save",
    user_id: "alice",
    tool_name: "memory.save",
    payload_json: payload,
    payload_hash: payloadHash,
    status: "pending",
    expires_at: Date.now() + 60000,
  }];

  const DB = makeDb({ runs, approvals });
  const result = await decideAgentApproval({ DB }, "alice", "approval-save", "approve");
  assert.equal(result.ok, true);
  const batch = DB.calls.find((call) => call.method === "batch");
  assert.equal(batch.statements.length, 4);
  assert.match(batch.statements[1].sql, /INSERT INTO memories.*WHERE changes\(\)=1/);
  assert.match(batch.statements[2].sql, /UPDATE agent_runs.*AND changes\(\)=1/);
  assert.match(batch.statements[3].sql, /INSERT INTO audit_events.*WHERE changes\(\)=1/);

  const replayDb = makeDb({ runs, approvals, batchChanges: [0, 0, 0, 0] });
  const replay = await decideAgentApproval({ DB: replayDb }, "alice", "approval-save", "approve");
  assert.equal(replay.ok, false, "a replay that did not claim the pending approval must not execute");
});


function makeGrantDb() {
  const state = {
    tools: [{ name: "memory.search", risk: "read", description: "Search own memory", enabled: 1 }],
    grants: [
      { user_id: "alice", tool_name: "memory.search", scope: "read:own_memory", revoked_at: null, created_at: 1 },
      { user_id: "bob", tool_name: "memory.search", scope: "read:own_memory", revoked_at: null, created_at: 2 },
    ],
    audit: [],
    batches: [],
    queries: [],
  };
  const db = {
    state,
    prepare(sql) {
      let params = [];
      return {
        get sql() { return sql; },
        get params() { return params; },
        bind(...values) { params = values; return this; },
        async run() { return { meta: { changes: 0 } }; },
        async first() {
          if (sql.includes("FROM tool_registry WHERE name=?")) {
            return state.tools.find((item) => item.name === params[0]) || null;
          }
          return null;
        },
        async all() {
          state.queries.push({ sql, params });
          if (sql.includes("FROM tool_registry")) return { results: state.tools };
          if (sql.includes("FROM tool_grants WHERE user_id=?")) {
            return { results: state.grants.filter((item) => item.user_id === params[0]) };
          }
          return { results: [] };
        },
      };
    },
    async batch(statements) {
      const update = statements[0];
      let changes = 0;
      if (update.sql.includes("INSERT INTO tool_grants")) {
        const [userId, toolName, scope, createdAt] = update.params;
        const grant = state.grants.find((item) =>
          item.user_id === userId && item.tool_name === toolName && item.scope === scope
        );
        if (!grant) {
          state.grants.push({ user_id: userId, tool_name: toolName, scope, revoked_at: null, created_at: createdAt });
          changes = 1;
        } else if (grant.revoked_at != null) {
          grant.revoked_at = null;
          grant.created_at = createdAt;
          changes = 1;
        }
      } else {
        const [revokedAt, userId, toolName, scope] = update.params;
        const grant = state.grants.find((item) =>
          item.user_id === userId && item.tool_name === toolName && item.scope === scope && item.revoked_at == null
        );
        if (grant) { grant.revoked_at = revokedAt; changes = 1; }
      }
      if (changes) {
        const audit = statements[1];
        state.audit.push({
          user_id: audit.params[0],
          run_id: audit.params[1],
          event_type: audit.params[2],
          details_json: audit.params[3],
          created_at: audit.params[4],
        });
      }
      state.batches.push(statements.map((item) => ({ sql: item.sql, params: item.params })));
      return [{ meta: { changes } }, { meta: { changes } }];
    },
  };
  return db;
}

test("tool grants are listed only for the requested user", async () => {
  const DB = makeGrantDb();
  const alice = await listAgentTools({ DB }, "alice");
  const aliceGrant = alice.find((item) => item.name === "memory.search").grants;
  assert.deepEqual(aliceGrant, [{ scope: "read:own_memory", active: true, revokedAt: null }]);
  assert.deepEqual(alice.find((item) => item.name === "memory.search").availableScopes, ["read:own_memory"]);
  const grantQuery = DB.state.queries.find((item) => item.sql.includes("FROM tool_grants"));
  assert.match(grantQuery.sql, /WHERE user_id=\\?/);
  assert.equal(grantQuery.params[0], "alice");
  assert.equal(DB.state.grants.filter((item) => item.user_id === "bob").length, 1);
});


test("a user can grant only an explicitly allow-listed tool scope", async () => {
  const DB = makeGrantDb();
  const result = await grantAgentTool({ DB }, "charlie", "memory.search", "read:own_memory");
  assert.deepEqual(result, { ok: true, status: "granted" });
  const grant = DB.state.grants.find((item) => item.user_id === "charlie");
  assert.equal(grant.tool_name, "memory.search");
  assert.equal(grant.scope, "read:own_memory");
  assert.equal(grant.revoked_at, null);
  assert.equal(DB.state.audit.length, 1);
  assert.equal(DB.state.audit[0].user_id, "charlie");
  assert.equal(DB.state.audit[0].event_type, "tool.grant_created");
});

test("a revoked grant can be re-enabled for its owner without changing another user", async () => {
  const DB = makeGrantDb();
  DB.state.grants.find((item) => item.user_id === "alice").revoked_at = 123;
  const result = await grantAgentTool({ DB }, "alice", "memory.search", "read:own_memory");
  assert.deepEqual(result, { ok: true, status: "granted" });
  assert.equal(DB.state.grants.find((item) => item.user_id === "alice").revoked_at, null);
  assert.equal(DB.state.grants.find((item) => item.user_id === "bob").revoked_at, null);
  assert.equal(DB.state.audit[0].user_id, "alice");
});

test("an already active grant is not duplicated or re-audited", async () => {
  const DB = makeGrantDb();
  const result = await grantAgentTool({ DB }, "alice", "memory.search", "read:own_memory");
  assert.deepEqual(result, { ok: true, status: "already_granted" });
  assert.equal(DB.state.grants.filter((item) => item.user_id === "alice" && item.tool_name === "memory.search").length, 1);
  assert.equal(DB.state.audit.length, 0);
});

test("unsupported or write scopes cannot be granted", async () => {
  const DB = makeGrantDb();
  const result = await grantAgentTool({ DB }, "alice", "memory.search", "write:own_memory");
  assert.equal(result.ok, false);
  assert.equal(DB.state.batches.length, 0);
  assert.equal(DB.state.audit.length, 0);
});


test("revoking a tool grant changes only that user's row and records an owner-scoped audit event", async () => {
  const DB = makeGrantDb();
  const result = await revokeAgentToolGrant({ DB }, "alice", "memory.search", "read:own_memory");
  assert.deepEqual(result, { ok: true, status: "revoked" });
  assert.ok(DB.state.grants.find((item) => item.user_id === "alice").revoked_at > 0);
  assert.equal(DB.state.grants.find((item) => item.user_id === "bob").revoked_at, null);
  assert.equal(DB.state.audit.length, 1);
  assert.equal(DB.state.audit[0].user_id, "alice");
  assert.equal(DB.state.audit[0].event_type, "tool.grant_revoked");
});

test("a user cannot revoke another user's grant by guessing its scope", async () => {
  const DB = makeGrantDb();
  const result = await revokeAgentToolGrant({ DB }, "alice", "memory.search", "write:own_memory");
  assert.equal(result.ok, false);
  assert.equal(DB.state.grants.find((item) => item.user_id === "bob").revoked_at, null);
  assert.equal(DB.state.audit.length, 0);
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
  assert.ok(batch.statements[0].sql.includes("UPDATE agent_approvals") && batch.statements[0].sql.includes("status='pending'"));
  assert.ok(batch.statements[1].sql.includes("INSERT INTO memories") && batch.statements[1].sql.includes("WHERE changes()=1"));
  assert.ok(batch.statements[2].sql.includes("UPDATE agent_runs") && batch.statements[2].sql.includes("AND changes()=1"));
  assert.ok(batch.statements[3].sql.includes("INSERT INTO audit_events") && batch.statements[3].sql.includes("WHERE changes()=1"));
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
  assert.ok(batch.statements[0].sql.includes("status='pending'") && batch.statements[0].sql.includes("expires_at>=?"));
  assert.ok(batch.statements[1].sql.includes("WHERE changes()=1"));
  assert.ok(batch.statements[2].sql.includes("AND changes()=1"));
  assert.ok(batch.statements[3].sql.includes("WHERE changes()=1"));
});


test("runtime schema initialization is cached per D1 binding after success", async () => {
  const DB = makeDb({ runs: seededRuns });
  await listAgentRuns({ DB }, "alice");
  await listAgentRuns({ DB }, "alice");

  const schemaWrites = DB.calls.filter((call) =>
    call.method === "run" && /^CREATE (?:TABLE|INDEX) IF NOT EXISTS/.test(call.sql)
  );
  assert.equal(schemaWrites.length, 10, "schema DDL should run once per D1 binding");
});

test("failed runtime schema initialization can be retried", async () => {
  let failFirstWrite = true;
  const calls = [];
  const DB = {
    calls,
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        async run() {
          calls.push({ method: "run", sql, params });
          if (failFirstWrite) {
            failFirstWrite = false;
            throw new Error("transient D1 failure");
          }
          return { meta: { changes: 0 } };
        },
        async all() { return { results: [] }; },
      };
    },
  };

  await assert.rejects(listAgentRuns({ DB }, "alice"), /transient D1 failure/);
  const rows = await listAgentRuns({ DB }, "alice");
  assert.deepEqual(rows, []);
  assert.equal(
    calls.filter((call) => call.method === "run" && /^CREATE (?:TABLE|INDEX) IF NOT EXISTS/.test(call.sql)).length,
    11,
    "one failed first attempt plus all ten DDL statements on retry",
  );
});
