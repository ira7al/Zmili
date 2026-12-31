import test from "node:test";
import assert from "node:assert/strict";
import { runOperationsCycle } from "../ops-manager.js";

function makeDb({ d1Fails = false } = {}) {
  const db = { statements: [], prepare(sql) {
    const query = { sql, params: [], bind(...params) { this.params = params; return this; },
      async run() { db.statements.push({ sql, params: this.params }); return { meta: { changes: 1 } }; },
      async first() { if (d1Fails) throw new Error("d1_unavailable"); return { ok: 1 }; }
    };
    return query;
  }};
  return db;
}

test("scheduled operations cycle records healthy D1 and public route checks", async () => {
  const DB = makeDb();
  const result = await runOperationsCycle({ DB }, { now: 1234, fetchImpl: async () => new Response("ok", { status: 200 }) });
  assert.equal(result.status, "healthy");
  assert.deepEqual(result.checks.map(x => x.name), ["d1", "homepage", "about", "pwa-manifest"]);
  assert.equal(DB.statements.length, 2);
  assert.match(DB.statements[1].sql, /INSERT OR IGNORE INTO ops_cycles/);
  assert.equal(DB.statements[1].params[0], "1234");
});

test("failed probes produce a degraded cycle without aborting other checks", async () => {
  const DB = makeDb({ d1Fails: true });
  const result = await runOperationsCycle({ DB }, { now: 5678, fetchImpl: async url => String(url).endsWith("/about") ? new Response("missing", { status: 503 }) : new Response("ok", { status: 200 }) });
  assert.equal(result.status, "degraded");
  assert.equal(result.checks.find(x => x.name === "d1").status, "error");
  assert.equal(result.checks.find(x => x.name === "about").status, "error");
  assert.equal(DB.statements.length, 2);
});

test("operations cycle requires the D1 binding", async () => {
  await assert.rejects(() => runOperationsCycle({}), /D1 binding required/);
});
