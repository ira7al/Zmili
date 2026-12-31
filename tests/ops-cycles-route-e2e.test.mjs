import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";

function makeDb({ uid = "github:360656783", rows = [] } = {}) {
  const calls = [];
  return {
    calls,
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        async first() { calls.push({ sql, params, method: "first" }); if (sql.includes("FROM sessions")) return { uid, name: "owner" }; return null; },
        async all() { calls.push({ sql, params, method: "all" }); return { results: rows }; },
        async run() { calls.push({ sql, params, method: "run" }); return { meta: { changes: 0 } }; }
      };
    }
  };
}
const request=(path,method="GET")=>new Request("https://zmili.irahal.online"+path,{method,headers:{cookie:"zs=synthetic-session"}});
test("ops cycle API rejects unauthenticated requests",async()=>{const r=await worker.fetch(new Request("https://zmili.irahal.online/ops/cycles"),{DB:makeDb()},{});assert.equal(r.status,401)});
test("ops cycle API is owner-only",async()=>{const DB=makeDb({uid:"github:someone-else"});const r=await worker.fetch(request("/ops/cycles"),{DB,GITHUB_REPO_OWNER_ID:"360656783"},{});assert.equal(r.status,403);assert.equal(DB.calls.some(x=>x.method==="all"),false)});
test("owner can read bounded operations history without writes",async()=>{const rows=[{cycle_id:"123",status:"healthy",checks_json:"[]",created_at:123}];const DB=makeDb({rows});const r=await worker.fetch(request("/ops/cycles?limit=999"),{DB,GITHUB_REPO_OWNER_ID:"360656783"},{});assert.equal(r.status,200);assert.equal(r.headers.get("cache-control"),"no-store");assert.deepEqual((await r.json()).items,rows);const q=DB.calls.find(x=>x.method==="all");assert.match(q.sql,/FROM ops_cycles/);assert.deepEqual(q.params,[100]);assert.equal(DB.calls.filter(x=>x.method==="run").length,0)});
test("ops cycle API is read-only and GET-only",async()=>{const DB=makeDb();const r=await worker.fetch(request("/ops/cycles","POST"),{DB,GITHUB_REPO_OWNER_ID:"360656783"},{});assert.equal(r.status,405)});

test("ops task discovery requires owner access and fails closed when GitHub App is not configured",async()=>{const noSession=await worker.fetch(new Request("https://zmili.irahal.online/ops/tasks"),{DB:makeDb()},{});assert.equal(noSession.status,401);const other=makeDb({uid:"github:other"});const forbidden=await worker.fetch(request("/ops/tasks"),{DB:other,GITHUB_REPO_OWNER_ID:"360656783"},{});assert.equal(forbidden.status,403);const owner=makeDb();const unavailable=await worker.fetch(request("/ops/tasks"),{DB:owner,GITHUB_REPO_OWNER_ID:"360656783"},{});assert.equal(unavailable.status,503)});
