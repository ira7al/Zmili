import test from "node:test";
import assert from "node:assert/strict";
import { runSharedAgent } from "../agent-runtime.js";

function makeDb(memories, grants) {
  const calls = [];
  return {
    calls,
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        async run() {
          calls.push({ method: "run", sql, params });
          return { meta: { changes: 1 } };
        },
        async first() {
          calls.push({ method: "first", sql, params });
          if (sql.includes("SELECT cancel_requested FROM agent_runs")) return { cancel_requested: 0 };
          if (sql.includes("SELECT enabled FROM tool_registry")) return { enabled: 1 };
          if (sql.includes("SELECT 1 ok FROM tool_grants")) {
            return grants.some((g) => g.user_id === params[0] && g.tool_name === params[1] && g.scope === params[2] && g.revoked_at == null) ? { ok: 1 } : null;
          }
          if (sql.includes("SELECT COUNT(*) n FROM memories")) return { n: memories.filter((m) => m.uid === params[0]).length };
          return null;
        },
        async all() {
          calls.push({ method: "all", sql, params });
          if (sql.includes("SELECT text,at FROM memories WHERE uid=?")) {
            const query = String(params[1] || "").replace(/^%|%$/g, "");
            return { results: memories.filter((m) => m.uid === params[0] && m.text.toLowerCase().includes(query.toLowerCase())).map((m) => ({ text: m.text, at: m.at })) };
          }
          return { results: [] };
        },
      };
    },
  };
}

async function searchAs(DB, userId) {
  let call = 0;
  let observedSystem = "";
  const result = await runSharedAgent({
    env: { DB },
    userId,
    channel: "web",
    conversationId: "memory-isolation-test",
    messages: [{ role: "user", content: "ابحث عن project marker" }],
    ask: async (messages) => {
      call += 1;
      if (call === 1) return { response: JSON.stringify({ type: "tool_call", tool: "memory.search", input: { query: "marker" } }), provider: "test" };
      observedSystem = messages[0].content;
      return { response: JSON.stringify({ type: "final", content: "تم البحث." }), provider: "test" };
    },
  });
  assert.equal(result.status, "completed");
  return observedSystem;
}

test("memory search never exposes another user's notes to the model", async () => {
  const memories = [
    { uid: "github:alice", text: "ALICE_ONLY_MARKER", at: 1 },
    { uid: "github:bob", text: "BOB_ONLY_MARKER", at: 2 },
  ];
  const grants = [
    { user_id: "github:alice", tool_name: "memory.search", scope: "read:own_memory", revoked_at: null },
    { user_id: "github:bob", tool_name: "memory.search", scope: "read:own_memory", revoked_at: null },
  ];
  const aliceDb = makeDb(memories, grants);
  const aliceSystem = await searchAs(aliceDb, "github:alice");
  assert.match(aliceSystem, /ALICE_ONLY_MARKER/);
  assert.doesNotMatch(aliceSystem, /BOB_ONLY_MARKER/);
  const aliceQuery = aliceDb.calls.find((x) => x.method === "all" && x.sql.includes("SELECT text,at FROM memories"));
  assert.match(aliceQuery.sql, /WHERE uid=\?/);
  assert.equal(aliceQuery.params[0], "github:alice");

  const bobDb = makeDb(memories, grants);
  const bobSystem = await searchAs(bobDb, "github:bob");
  assert.match(bobSystem, /BOB_ONLY_MARKER/);
  assert.doesNotMatch(bobSystem, /ALICE_ONLY_MARKER/);
  const bobQuery = bobDb.calls.find((x) => x.method === "all" && x.sql.includes("SELECT text,at FROM memories"));
  assert.equal(bobQuery.params[0], "github:bob");
});


test("a revoked memory-search grant stays revoked when a new agent run starts", async () => {
  const DB = makeDb([], [
    { user_id: "github:alice", tool_name: "memory.search", scope: "read:own_memory", revoked_at: 123 },
  ]);
  const result = await runSharedAgent({
    env: { DB },
    userId: "github:alice",
    channel: "web",
    conversationId: "revoked-grant-test",
    messages: [{ role: "user", content: "ابحث عن marker" }],
    ask: async () => ({
      response: JSON.stringify({ type: "tool_call", tool: "memory.search", input: { query: "marker" } }),
      provider: "test",
    }),
  });

  assert.equal(result.status, "blocked");
  const grantCheck = DB.calls.find((call) =>
    call.method === "first" && call.sql.includes("SELECT 1 ok FROM tool_grants")
  );
  assert.ok(grantCheck, "the runtime must check the existing grant");
  assert.deepEqual(grantCheck.params, ["github:alice", "memory.search", "read:own_memory"]);
  assert.equal(
    DB.calls.some((call) => call.sql.includes("INSERT OR IGNORE INTO tool_grants")),
    false,
    "starting a run must never recreate a revoked grant",
  );
});
