import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import worker from "../worker.js";

const hash = (value) => createHash("sha256").update(value).digest("hex");

function memoryDb() {
  const state = {
    sessions: [
      { hash: hash("alice-cookie"), uid: "github:alice", name: "alice", expires: Date.now() + 60_000 },
      { hash: hash("bob-cookie"), uid: "github:bob", name: "bob", expires: Date.now() + 60_000 },
    ],
    memories: [
      { id: 1, uid: "github:alice", text: "ALICE_PRIVATE_NOTE", at: 1 },
      { id: 2, uid: "github:bob", text: "BOB_PRIVATE_NOTE", at: 2 },
    ],
    events: [
      { id: 1, uid: "github:alice", kind: "alice_event", info: "private", at: 1 },
      { id: 2, uid: "github:bob", kind: "bob_event", info: "private", at: 2 },
    ],
  };

  return {
    state,
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        async first() {
          if (sql.startsWith("SELECT uid,name FROM sessions")) {
            const [sessionHash, now] = params;
            const row = state.sessions.find((item) =>
              item.hash === sessionHash &&
              item.expires > now &&
              item.uid.startsWith("github:")
            );
            return row ? { uid: row.uid, name: row.name } : null;
          }
          return null;
        },
        async all() {
          if (sql.startsWith("SELECT id,text FROM memories WHERE uid=?")) {
            return { results: state.memories.filter((item) => item.uid === params[0]).map(({id,text}) => ({id,text})) };
          }
          if (sql.startsWith("SELECT kind,info,at FROM events WHERE uid=?")) {
            return { results: state.events.filter((item) => item.uid === params[0]).map(({kind,info,at}) => ({kind,info,at})) };
          }
          if (sql.startsWith("SELECT COUNT(*) n FROM memories WHERE uid=?")) {
            return { results: [{ n: state.memories.filter((item) => item.uid === params[0]).length }] };
          }
          return { results: [] };
        },
        async run() {
          if (sql.startsWith("DELETE FROM memories WHERE id=? AND uid=?")) {
            const [id, uid] = params;
            const before = state.memories.length;
            state.memories = state.memories.filter((item) => !(item.id === id && item.uid === uid));
            return { meta: { changes: before - state.memories.length } };
          }
          if (sql.startsWith("INSERT INTO memories(uid,text,at)")) {
            const [uid, text, at] = params;
            state.memories.push({ id: Math.max(0, ...state.memories.map((item) => item.id)) + 1, uid, text, at });
            return { meta: { changes: 1 } };
          }
          return { meta: { changes: 0 } };
        },
      };
    },
  };
}

const request = (method, cookie, body) => new Request("https://zmili.irahal.online/memory/api", {
  method,
  headers: {
    cookie: "zs=" + cookie,
    ...(body ? { "content-type": "application/json" } : {}),
    ...(method !== "GET" ? { origin: "https://zmili.irahal.online" } : {}),
  },
  ...(body ? { body: JSON.stringify(body) } : {}),
});

test("memory API lists only the authenticated user's notes and events", async () => {
  const DB = memoryDb();
  const alice = await worker.fetch(request("GET", "alice-cookie"), { DB }, {});
  const aliceData = await alice.json();
  assert.deepEqual(aliceData.memories.map((item) => item.text), ["ALICE_PRIVATE_NOTE"]);
  assert.deepEqual(aliceData.events.map((item) => item.kind), ["alice_event"]);

  const bob = await worker.fetch(request("GET", "bob-cookie"), { DB }, {});
  const bobData = await bob.json();
  assert.deepEqual(bobData.memories.map((item) => item.text), ["BOB_PRIVATE_NOTE"]);
  assert.deepEqual(bobData.events.map((item) => item.kind), ["bob_event"]);
});

test("memory API writes and deletes only rows owned by the authenticated user", async () => {
  const DB = memoryDb();
  const created = await worker.fetch(request("POST", "alice-cookie", { text: "ALICE_NEW_NOTE" }), { DB }, {});
  assert.equal(created.status, 200);
  assert.ok(DB.state.memories.some((item) => item.uid === "github:alice" && item.text === "ALICE_NEW_NOTE"));

  const deniedDelete = await worker.fetch(request("DELETE", "bob-cookie", { id: 1 }), { DB }, {});
  assert.equal(deniedDelete.status, 200);
  assert.ok(DB.state.memories.some((item) => item.id === 1 && item.uid === "github:alice" && item.text === "ALICE_PRIVATE_NOTE"));

  const ownerDelete = await worker.fetch(request("DELETE", "alice-cookie", { id: 1 }), { DB }, {});
  assert.equal(ownerDelete.status, 200);
  assert.equal(DB.state.memories.some((item) => item.id === 1), false);
});


function approvalsDb() {
  const state = {
    sessions: [
      { hash: hash("alice-cookie"), uid: "github:alice", name: "alice", expires: Date.now() + 60_000 },
      { hash: hash("bob-cookie"), uid: "github:bob", name: "bob", expires: Date.now() + 60_000 },
    ],
    approvals: [
      { id: 10, uid: "github:alice", payload: JSON.stringify({ repo: "ira7al/Zmili", message: "Alice PR" }), status: "pending", at: Date.now() },
      { id: 20, uid: "github:bob", payload: JSON.stringify({ repo: "ira7al/Zmili", message: "Bob PR" }), status: "pending", at: Date.now() },
    ],
    updates: [],
  };
  return {
    state,
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        async first() {
          if (sql.startsWith("SELECT uid,name FROM sessions")) {
            const [sessionHash, now] = params;
            const row = state.sessions.find((item) => item.hash === sessionHash && item.expires > now && item.uid.startsWith("github:"));
            return row ? { uid: row.uid, name: row.name } : null;
          }
          if (sql.startsWith("SELECT payload FROM approvals WHERE id=? AND uid=? AND at>=?")) {
            const [id, uid, since] = params;
            const row = state.approvals.find((item) => item.id === id && item.uid === uid && item.at >= since);
            return row ? { payload: row.payload } : null;
          }
          return null;
        },
        async all() {
          if (sql.startsWith("SELECT id,payload FROM approvals WHERE uid=?")) {
            const [uid, since] = params;
            return { results: state.approvals.filter((item) => item.uid === uid && item.status === "pending" && item.at >= since).map(({id,payload}) => ({id,payload})) };
          }
          return { results: [] };
        },
        async run() {
          if (sql.startsWith("UPDATE approvals SET status=? WHERE id=? AND uid=? AND status='pending'")) {
            const [status, id, uid] = params;
            const row = state.approvals.find((item) => item.id === id && item.uid === uid && item.status === "pending");
            if (row) row.status = status;
            state.updates.push({ sql, params, changes: row ? 1 : 0 });
            return { meta: { changes: row ? 1 : 0 } };
          }
          return { meta: { changes: 0 } };
        },
      };
    },
  };
}

test("legacy GitHub PR approvals are listed only for the signed-in owner", async () => {
  const DB = approvalsDb();
  const alice = await worker.fetch(new Request("https://zmili.irahal.online/approvals/api", { headers: { cookie: "zs=alice-cookie" } }), { DB }, {});
  const aliceData = await alice.json();
  assert.deepEqual(aliceData.items.map((item) => item.message), ["Alice PR"]);

  const bob = await worker.fetch(new Request("https://zmili.irahal.online/approvals/api", { headers: { cookie: "zs=bob-cookie" } }), { DB }, {});
  const bobData = await bob.json();
  assert.deepEqual(bobData.items.map((item) => item.message), ["Bob PR"]);
});

test("a user cannot reject or claim another user's pending PR approval", async () => {
  const DB = approvalsDb();
  const response = await worker.fetch(new Request("https://zmili.irahal.online/approvals/api", {
    method: "POST",
    headers: { cookie: "zs=bob-cookie", origin: "https://zmili.irahal.online", "content-type": "application/json" },
    body: JSON.stringify({ id: 10, action: "reject" }),
  }), { DB }, {});
  assert.equal(response.status, 409);
  assert.equal(DB.state.approvals.find((item) => item.id === 10).status, "pending");
  assert.equal(DB.state.updates.length, 0);
});
