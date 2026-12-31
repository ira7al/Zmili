import test from "node:test";
import assert from "node:assert/strict";
import { listAgentRunSteps } from "../agent-runtime.js";

function makeDb() {
  const calls = [];
  const runs = [
    { run_id: "run-alice", user_id: "alice" },
    { run_id: "run-bob", user_id: "bob" },
  ];
  const steps = [
    { id: 1, run_id: "run-alice", user_id: "alice", step_index: 0, event_type: "run.started", tool_name: null, status: "running", details_json: '{"step":"start"}', created_at: 10 },
    { id: 2, run_id: "run-alice", user_id: "alice", step_index: 1, event_type: "tool.completed", tool_name: "memory.search", status: "completed", details_json: '{"tool":"memory.search","outputSummary":"2 results"}', created_at: 20 },
    { id: 3, run_id: "run-bob", user_id: "bob", step_index: 0, event_type: "run.started", tool_name: null, status: "running", details_json: '{"step":"private"}', created_at: 30 },
  ];
  return {
    calls,
    prepare(sql) {
      let params = [];
      return {
        get sql() { return sql; },
        get params() { return params; },
        bind(...values) { params = values; return this; },
        async run() { return { meta: { changes: 0 } }; },
        async first() {
          calls.push({ method: "first", sql, params });
          if (sql.includes("SELECT run_id FROM agent_runs")) {
            return runs.find((row) => row.run_id === params[0] && row.user_id === params[1]) || null;
          }
          return null;
        },
        async all() {
          calls.push({ method: "all", sql, params });
          if (sql.includes("FROM agent_steps")) {
            return { results: steps.filter((row) => row.run_id === params[0] && row.user_id === params[1]).map((row) => ({ id: row.id, stepIndex: row.step_index, eventType: row.event_type, tool: row.tool_name, status: row.status, detailsJson: row.details_json, createdAt: row.created_at })) };
          }
          return { results: [] };
        },
      };
    },
  };
}

test("run step history returns only rows scoped to the owner and run", async () => {
  const DB = makeDb();
  const rows = await listAgentRunSteps({ DB }, "alice", "run-alice");
  assert.equal(rows.length, 2);
  assert.deepEqual(rows.map((row) => row.eventType), ["run.started", "tool.completed"]);
  assert.deepEqual(rows[1].details, { tool: "memory.search", outputSummary: "2 results" });
  const query = DB.calls.find((call) => call.method === "all" && call.sql.includes("FROM agent_steps"));
  assert.match(query.sql, /WHERE run_id=\? AND user_id=\?/);
  assert.deepEqual(query.params, ["run-alice", "alice"]);
});

test("a user cannot read another user's step history by guessing a run ID", async () => {
  const DB = makeDb();
  const rows = await listAgentRunSteps({ DB }, "bob", "run-alice");
  assert.equal(rows, null);
  assert.equal(DB.calls.some((call) => call.method === "all" && call.sql.includes("FROM agent_steps")), false);
  const ownerCheck = DB.calls.find((call) => call.method === "first" && call.sql.includes("FROM agent_runs"));
  assert.match(ownerCheck.sql, /run_id=\? AND user_id=\?/);
  assert.deepEqual(ownerCheck.params, ["run-alice", "bob"]);
});
