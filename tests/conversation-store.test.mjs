import test from "node:test";
import assert from "node:assert/strict";
import { conversationApi } from "../conversation-store.js";

function makeDb(seed = []) {
  const rows = new Map(seed.map(row => [row.user_id + ":" + row.conversation_id, { ...row }]));
  const calls = [];
  return {
    rows,
    calls,
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        async run() {
          calls.push({ method: "run", sql, params });
          if (sql.startsWith("INSERT INTO conversation_history")) {
            const [conversation_id, user_id, messages_json, created_at, updated_at] = params;
            const key = user_id + ":" + conversation_id;
            const previous = rows.get(key);
            rows.set(key, { conversation_id, user_id, messages_json, created_at: previous?.created_at || created_at, updated_at });
          } else if (sql.startsWith("DELETE FROM conversation_history")) {
            rows.delete(params[0] + ":" + params[1]);
          }
          return { meta: { changes: 1 } };
        },
        async first() {
          calls.push({ method: "first", sql, params });
          if (sql.includes("FROM conversation_history")) return rows.get(params[0] + ":" + params[1]) || null;
          return null;
        },
      };
    },
  };
}

const guard = async () => true;
const req = (method, body) => new Request("https://zmili.test/conversations/api", {
  method,
  headers: { "content-type": "application/json", origin: "https://zmili.test" },
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});

test("conversation history is isolated by authenticated user without runtime schema writes", async () => {
  const DB = makeDb([
    { user_id: "alice", conversation_id: "default", messages_json: JSON.stringify([{ role: "user", content: "ALICE_PRIVATE" }]), updated_at: 1 },
    { user_id: "bob", conversation_id: "default", messages_json: JSON.stringify([{ role: "user", content: "BOB_PRIVATE" }]), updated_at: 2 },
  ]);
  const alice = await conversationApi(req("GET"), { DB }, new URL("https://zmili.test/conversations/api"), { uid: "alice" }, guard);
  const bob = await conversationApi(req("GET"), { DB }, new URL("https://zmili.test/conversations/api"), { uid: "bob" }, guard);
  assert.deepEqual((await alice.json()).messages, [{ role: "user", content: "ALICE_PRIVATE" }]);
  assert.deepEqual((await bob.json()).messages, [{ role: "user", content: "BOB_PRIVATE" }]);
  const query = DB.calls.find(call => call.method === "first");
  assert.match(query.sql, /WHERE user_id=\? AND conversation_id=\?/);
  assert.deepEqual(query.params, ["alice", "default"]);
  assert.equal(DB.calls.some(call => /^(CREATE|ALTER|DROP)\s/i.test(call.sql.trim())), false);
});

test("conversation history upserts only the current user's bounded messages", async () => {
  const DB = makeDb();
  const messages = [{ role: "user", content: "hello" }, { role: "assistant", content: "welcome" }];
  const response = await conversationApi(req("PUT", { messages }), { DB }, new URL("https://zmili.test/conversations/api"), { uid: "alice" }, guard);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).count, 2);
  const row = DB.rows.get("alice:default");
  assert.deepEqual(JSON.parse(row.messages_json), messages);
  assert.equal(row.user_id, "alice");
  assert.match(DB.calls.find(call => call.sql.startsWith("INSERT INTO")).sql, /ON CONFLICT\(user_id, conversation_id\) DO UPDATE/);
  assert.equal(DB.calls.some(call => /^(CREATE|ALTER|DROP)\s/i.test(call.sql.trim())), false);
});

test("missing conversation schema fails closed instead of creating tables at runtime", async () => {
  const calls = [];
  const DB = {
    prepare(sql) {
      calls.push(sql);
      return {
        bind() { return this; },
        async first() { throw new Error("no such table: conversation_history"); },
      };
    },
  };
  const response = await conversationApi(req("GET"), { DB }, new URL("https://zmili.test/conversations/api"), { uid: "alice" }, guard);
  assert.equal(response.status, 503);
  assert.deepEqual(calls, [
    "SELECT messages_json, updated_at FROM conversation_history WHERE user_id=? AND conversation_id=?",
  ]);
});

test("conversation writes reject cross-origin mutations before database writes", async () => {
  const DB = makeDb();
  const response = await conversationApi(req("PUT", { messages: [{ role: "user", content: "x" }] }), { DB }, new URL("https://zmili.test/conversations/api"), { uid: "alice" }, async () => false);
  assert.equal(response.status, 403);
  assert.equal(DB.calls.length, 0);
});

test("conversation API rejects invalid roles, oversized messages and malformed bodies", async () => {
  const DB = makeDb();
  const url = new URL("https://zmili.test/conversations/api");
  for (const messages of [
    [{ role: "system", content: "not allowed" }],
    [{ role: "user", content: "x".repeat(14001) }],
    Array.from({ length: 31 }, () => ({ role: "user", content: "x" })),
  ]) {
    const response = await conversationApi(req("PUT", { messages }), { DB }, url, { uid: "alice" }, guard);
    assert.equal(response.status, 400);
  }
  const malformed = new Request("https://zmili.test/conversations/api", { method: "PUT", headers: { origin: "https://zmili.test" }, body: "{" });
  const response = await conversationApi(malformed, { DB }, url, { uid: "alice" }, guard);
  assert.equal(response.status, 400);
  assert.equal(DB.rows.size, 0);
});

test("conversation API requires authentication and supports owner-scoped deletion", async () => {
  const DB = makeDb([
    { user_id: "alice", conversation_id: "default", messages_json: "[]", updated_at: 1 },
    { user_id: "bob", conversation_id: "default", messages_json: "[]", updated_at: 2 },
  ]);
  const url = new URL("https://zmili.test/conversations/api");
  const anonymous = await conversationApi(req("GET"), { DB }, url, null, guard);
  assert.equal(anonymous.status, 401);
  const response = await conversationApi(req("DELETE"), { DB }, url, { uid: "alice" }, guard);
  assert.equal(response.status, 200);
  assert.equal(DB.rows.has("alice:default"), false);
  assert.equal(DB.rows.has("bob:default"), true);
});

test("conversation writes ignore caller-supplied identity fields and stay bound to the authenticated session", async () => {
  const DB = makeDb([
    { user_id: "bob", conversation_id: "default", messages_json: JSON.stringify([{ role: "user", content: "BOB_PRIVATE" }]), updated_at: 1 },
  ]);
  const response = await conversationApi(
    req("PUT", {
      uid: "bob",
      userId: "bob",
      user_id: "bob",
      messages: [{ role: "user", content: "ALICE_AUTHENTICATED_WRITE" }],
    }),
    { DB },
    new URL("https://zmili.test/conversations/api"),
    { uid: "alice" },
    guard,
  );
  assert.equal(response.status, 200);
  assert.equal(DB.rows.has("alice:default"), true);
  assert.equal(DB.rows.has("bob:default"), true);
  assert.deepEqual(JSON.parse(DB.rows.get("alice:default").messages_json), [
    { role: "user", content: "ALICE_AUTHENTICATED_WRITE" },
  ]);
  assert.deepEqual(JSON.parse(DB.rows.get("bob:default").messages_json), [
    { role: "user", content: "BOB_PRIVATE" },
  ]);
  const write = DB.calls.find((call) => call.method === "run" && call.sql.startsWith("INSERT INTO conversation_history"));
  assert.equal(write.params[1], "alice");
});
