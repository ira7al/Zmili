import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";

const ownerUid = "github:360656783";
function makeDb() {
  const calls = [];
  return {
    calls,
    async batch(statements) { return Promise.all(statements.map(statement => statement.run())); },
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        async run() { calls.push({ sql, params, method: "run" }); return { meta: { changes: 1 } }; },
        async first() {
          calls.push({ sql, params, method: "first" });
          if (sql.includes("FROM sessions")) return { uid: ownerUid, name: "owner" };
          return null;
        },
        async all() { calls.push({ sql, params, method: "all" }); return { results: [] }; }
      };
    }
  };
}
const authenticated = (path, init = {}) => new Request("https://zmili.irahal.online" + path, {
  ...init,
  headers: { cookie: "zs=synthetic-session", ...(init.headers || {}) }
});

test("Mission Control page requires an authenticated session", async () => {
  const response = await worker.fetch(new Request("https://zmili.irahal.online/mission-control"), { DB: makeDb() }, {});
  assert.equal(response.status, 302);
  assert.match(response.headers.get("location"), /login\/github/);
});

test("Mission Control API rejects unauthenticated requests", async () => {
  const response = await worker.fetch(new Request("https://zmili.irahal.online/mission/api"), { DB: makeDb() }, {});
  assert.equal(response.status, 401);
});

test("Mission Control writes reject cross-origin requests", async () => {
  const response = await worker.fetch(authenticated("/mission/api/missions", {
    method: "POST",
    headers: { origin: "https://attacker.example", "content-type": "application/json" },
    body: JSON.stringify({ goal: "Build a safe app" })
  }), { DB: makeDb() }, {});
  assert.equal(response.status, 403);
});

test("Mission Control owner can create a mission through the authenticated Worker route", async () => {
  const DB = makeDb();
  const response = await worker.fetch(authenticated("/mission/api/missions", {
    method: "POST",
    headers: { origin: "https://zmili.irahal.online", "content-type": "application/json" },
    body: JSON.stringify({ goal: "Build a safe app" })
  }), { DB }, {});
  assert.equal(response.status, 201);
  const body = await response.json();
  assert.equal(body.taskCount, 5);
  const inserts = DB.calls.filter(x => x.method === "run" && x.sql.startsWith("INSERT INTO"));
  assert.equal(inserts.length, 6);
  assert.ok(inserts.every(x => x.params.includes(ownerUid)));
});
