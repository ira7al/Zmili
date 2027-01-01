import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";
import { generateKeyPairSync, webcrypto } from "node:crypto";

globalThis.crypto ||= webcrypto;

function makeDb({ uid = "github:360656783", rows = [], discoveryRows = [], missingDiscovery = false } = {}) {
  const calls = [];
  return {
    calls,
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        async first() { calls.push({ sql, params, method: "first" }); if (sql.includes("FROM sessions")) return { uid, name: "owner" }; return null; },
        async all() { calls.push({ sql, params, method: "all" }); if(sql.includes("ops_discovery_cycles")){if(missingDiscovery)throw new Error("no such table");return {results:discoveryRows}} return { results: rows }; },
        async run() { calls.push({ sql, params, method: "run" }); return { meta: { changes: sql.includes("INSERT OR IGNORE INTO ops_tasks") ? 1 : 0 } }; }
      };
    }
  };
}
const request=(path,method="GET")=>new Request("https://zmili.irahal.online"+path,{method,headers:{cookie:"zs=synthetic-session"}});
test("ops cycle API rejects unauthenticated requests",async()=>{const r=await worker.fetch(new Request("https://zmili.irahal.online/ops/cycles"),{DB:makeDb()},{});assert.equal(r.status,401)});
test("ops cycle API is owner-only",async()=>{const DB=makeDb({uid:"github:someone-else"});const r=await worker.fetch(request("/ops/cycles"),{DB,GITHUB_REPO_OWNER_ID:"360656783"},{});assert.equal(r.status,403);assert.equal(DB.calls.some(x=>x.method==="all"),false)});
test("owner can read bounded operations history without writes",async()=>{const rows=[{cycle_id:"123",status:"healthy",checks_json:"[]",created_at:123}];const discoveryRows=[{cycle_id:"456",status:"healthy",documents_scanned:3,candidates_found:4,tasks_imported:2,tree_truncated:0,error:null,created_at:456}];const DB=makeDb({rows,discoveryRows});const r=await worker.fetch(request("/ops/cycles?limit=999"),{DB,GITHUB_REPO_OWNER_ID:"360656783"},{});assert.equal(r.status,200);assert.equal(r.headers.get("cache-control"),"no-store");const body=await r.json();assert.deepEqual(body.items,rows);assert.deepEqual(body.discoveryItems,discoveryRows);const q=DB.calls.find(x=>x.method==="all"&&x.sql.includes("FROM ops_cycles"));assert.deepEqual(q.params,[100]);const dq=DB.calls.find(x=>x.method==="all"&&x.sql.includes("ops_discovery_cycles"));assert.deepEqual(dq.params,[100]);assert.equal(DB.calls.filter(x=>x.method==="run").length,0)});
test("health history remains available before the discovery table is initialized",async()=>{const rows=[{cycle_id:"123",status:"healthy",checks_json:"[]",created_at:123}];const DB=makeDb({rows,missingDiscovery:true});const r=await worker.fetch(request("/ops/cycles"),{DB,GITHUB_REPO_OWNER_ID:"360656783"},{});assert.equal(r.status,200);const body=await r.json();assert.deepEqual(body.items,rows);assert.deepEqual(body.discoveryItems,[])});
test("ops cycle API is read-only and GET-only",async()=>{const DB=makeDb();const r=await worker.fetch(request("/ops/cycles","POST"),{DB,GITHUB_REPO_OWNER_ID:"360656783"},{});assert.equal(r.status,405)});

test("ops task discovery requires owner access and fails closed when GitHub App is not configured",async()=>{const noSession=await worker.fetch(new Request("https://zmili.irahal.online/ops/tasks"),{DB:makeDb()},{});assert.equal(noSession.status,401);const other=makeDb({uid:"github:other"});const forbidden=await worker.fetch(request("/ops/tasks"),{DB:other,GITHUB_REPO_OWNER_ID:"360656783"},{});assert.equal(forbidden.status,403);const owner=makeDb();const unavailable=await worker.fetch(request("/ops/tasks"),{DB:owner,GITHUB_REPO_OWNER_ID:"360656783"},{});assert.equal(unavailable.status,200);const unavailableBody=await unavailable.json();assert.equal(unavailableBody.readOnly,true);assert.match(unavailableBody.discoveryError,/GitHub App/);assert.deepEqual(unavailableBody.savedItems,[])});

test("ops task import rejects unauthenticated and cross-origin writes",async()=>{const unauth=await worker.fetch(new Request("https://zmili.irahal.online/ops/tasks/import",{method:"POST"}),{DB:makeDb()},{});assert.equal(unauth.status,401);const cross=await worker.fetch(request("/ops/tasks/import","POST"),{DB:makeDb(),GITHUB_REPO_OWNER_ID:"360656783"},{});assert.equal(cross.status,403)});
test("owner can persist task proposals without enabling execution",async()=>{const DB=makeDb();const response=await worker.fetch(new Request("https://zmili.irahal.online/ops/tasks/import",{method:"POST",headers:{cookie:"zs=synthetic-session",origin:"https://zmili.irahal.online","content-type":"application/json"},body:JSON.stringify({items:[{source:"GitHub Issue",sourceId:"9",title:"Review auth tests",description:"Check owner isolation",priority:"P1",assignee:"qa",plan:["Review"],tests:["node --test"],sourceUrl:"https://github.com/ira7al/Zmili/issues/9"}]})}),{DB,GITHUB_REPO_OWNER_ID:"360656783"},{});assert.equal(response.status,201);const body=await response.json();assert.equal(body.imported,1);assert.equal(body.executionEnabled,false);assert.ok(DB.calls.some(x=>x.sql.includes("INSERT OR IGNORE INTO ops_tasks")));assert.ok(DB.calls.some(x=>x.sql.includes("INSERT INTO ops_task_events")))});
test("ops task import validates request size and method",async()=>{const DB=makeDb();const wrong=await worker.fetch(request("/ops/tasks/import","PUT"),{DB,GITHUB_REPO_OWNER_ID:"360656783"},{});assert.equal(wrong.status,405)});


test("ops task discovery scans README when Issues: Read permission is unavailable", async () => {
  const DB = makeDb();
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const originalFetch = globalThis.fetch;
  const tokenRequests = [];
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(String(input));
    if (url.pathname === "/app/installations/67890/access_tokens" && init.method === "POST") {
      const permissions = JSON.parse(init.body).permissions;
      tokenRequests.push(permissions);
      if (permissions.contents === "read") {
        return new Response(JSON.stringify({ token: "docs-token" }), {
          status: 201, headers: { "content-type": "application/json" }
        });
      }
      return new Response(JSON.stringify({ message: "The permissions requested are not granted to this installation." }), {
        status: 422, headers: { "content-type": "application/json" }
      });
    }
    if (url.pathname === "/repos/ira7al/Zmili/git/trees/main") {
      return new Response(JSON.stringify({ truncated: false, tree: [
        { type: "blob", path: "README.md", size: 100 }
      ] }), { status: 200, headers: { "content-type": "application/json" } });
    }
    if (url.pathname === "/repos/ira7al/Zmili/contents/README.md") {
      return new Response(JSON.stringify({
        encoding: "base64",
        content: Buffer.from("# Roadmap\n- [ ] Continue README task discovery", "utf8").toString("base64")
      }), { status: 200, headers: { "content-type": "application/json" } });
    }
    return new Response(JSON.stringify({ message: "not found" }), {
      status: 404, headers: { "content-type": "application/json" }
    });
  };
  try {
    const response = await worker.fetch(request("/ops/tasks"), {
      DB,
      GITHUB_APP_ID: "12345",
      GITHUB_APP_INSTALLATION_ID: "67890",
      GITHUB_APP_PRIVATE_KEY: privateKey.export({ type: "pkcs8", format: "pem" }),
      GITHUB_REPO_OWNER_ID: "360656783"
    }, {});
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.readOnly, true);
    assert.equal(body.sources.docs, true);
    assert.equal(body.sources.issues, false);
    assert.equal(body.sources.issuesStatus, "permission_required");
    assert.equal(body.items.length, 1);
    assert.match(body.items[0].title, /Continue README task discovery/);
    assert.match(body.discoveryError, /Issues: Read/);
    assert.deepEqual(tokenRequests, [{ contents: "read" }, { issues: "read" }]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
