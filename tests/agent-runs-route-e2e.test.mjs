import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";

const ownerUid = "github:360656783";
const ownerRun = "00000000-0000-4000-8000-000000000001";
const otherRun = "00000000-0000-4000-8000-000000000002";

function makeDb() {
  const calls = [];
  const runs = [
    { run_id: ownerRun, user_id: ownerUid, channel: "web", goal: "Owner private task", status: "completed", answer: "done", created_at: 10, updated_at: 20 },
    { run_id: otherRun, user_id: "github:999999999", channel: "web", goal: "Other private task", status: "completed", answer: "private", created_at: 11, updated_at: 21 },
  ];
  const steps = [
    { id: 1, run_id: ownerRun, user_id: ownerUid, step_index: 0, event_type: "run.started", tool_name: null, status: "running", details_json: '{"step":"start"}', created_at: 10 },
    { id: 2, run_id: ownerRun, user_id: ownerUid, step_index: 1, event_type: "run.finished", tool_name: null, status: "completed", details_json: '{"answerSummary":"done"}', created_at: 20 },
    { id: 3, run_id: otherRun, user_id: "github:999999999", step_index: 0, event_type: "run.started", tool_name: null, status: "running", details_json: '{"step":"private"}', created_at: 11 },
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
          if (sql.includes("FROM sessions")) return { uid: ownerUid, name: "ira7al" };
          if (sql.includes("SELECT run_id FROM agent_runs")) {
            return runs.find((row) => row.run_id === params[0] && row.user_id === params[1]) || null;
          }
          return null;
        },
        async all() {
          calls.push({ method: "all", sql, params });
          if (sql.includes("FROM agent_runs")) {
            return { results: runs.filter((row) => row.user_id === params[0]).map((row) => ({
              runId: row.run_id, channel: row.channel, goal: row.goal, status: row.status,
              answer: row.answer, createdAt: row.created_at, updatedAt: row.updated_at,
            })) };
          }
          if (sql.includes("FROM agent_steps")) {
            return { results: steps.filter((row) => row.run_id === params[0] && row.user_id === params[1]).map((row) => ({
              id: row.id, stepIndex: row.step_index, eventType: row.event_type, tool: row.tool_name,
              status: row.status, detailsJson: row.details_json, createdAt: row.created_at,
            })) };
          }
          return { results: [] };
        },
      };
    },
  };
}

function authedRequest(path) {
  return new Request("https://zmili.irahal.online" + path, {
    headers: { cookie: "zs=synthetic-owner-session" },
  });
}

test("authenticated run history route returns only the current user's runs", async () => {
  const DB = makeDb();
  const response = await worker.fetch(authedRequest("/agent/runs"), { DB }, {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.deepEqual(body.items.map((item) => item.runId), [ownerRun]);
  assert.equal(body.items[0].goal, "Owner private task");
  const query = DB.calls.find((call) => call.method === "all" && call.sql.includes("FROM agent_runs"));
  assert.match(query.sql, /WHERE user_id=\?/);
  assert.equal(query.params[0], ownerUid);
});

test("authenticated step history route returns own steps and hides another user's run", async () => {
  const DB = makeDb();
  const own = await worker.fetch(authedRequest("/agent/runs/" + ownerRun + "/steps"), { DB }, {});
  assert.equal(own.status, 200);
  const body = await own.json();
  assert.deepEqual(body.items.map((item) => item.eventType), ["run.started", "run.finished"]);
  assert.deepEqual(body.items[1].details, { answerSummary: "done" });

  const denied = await worker.fetch(authedRequest("/agent/runs/" + otherRun + "/steps"), { DB }, {});
  assert.equal(denied.status, 404);
  const stepQueries = DB.calls.filter((call) => call.method === "all" && call.sql.includes("FROM agent_steps"));
  assert.equal(stepQueries.length, 1, "the other user's run must be rejected before reading steps");
  assert.deepEqual(stepQueries[0].params, [ownerRun, ownerUid]);
});
