import test from "node:test";
import assert from "node:assert/strict";
import { missionControlApi, missionControlPage, recordAgentUsage } from "../mission-control.js";

function dbProbe({ failedRuns = [], existingProposals = [], changes = 1 } = {}) {
  const calls=[];
  return {calls,async batch(statements){calls.push({method:"batch",count:statements.length});return Promise.all(statements.map(statement=>statement.run()))},prepare(sql){let params=[];return{bind(...v){params=v;return this},async run(){calls.push({sql,params});return{meta:{changes}}},async all(){calls.push({sql,params});return{results:sql.includes("FROM agent_runs")?failedRuns:sql.includes("FROM repair_proposals")?existingProposals:[]}},async first(){calls.push({sql,params});return{runs:0,input_tokens:0,output_tokens:0,total_tokens:0,estimated_cost_usd:0,priced_runs:0}}}}};
}
test("Mission Control page is private and not cacheable",async()=>{
 const r=await missionControlPage();assert.equal(r.status,200);assert.equal(r.headers.get("cache-control"),"no-store");assert.match(await r.text(),/Self-Healing/);
});
test("mission creation scopes every inserted record to the authenticated user",async()=>{
 const DB=dbProbe(),user={uid:"github:owner-1"};
 const req=new Request("https://zmili.irahal.online/mission/api/missions",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({goal:"Build a secure website"})});
 const r=await missionControlApi(req,{DB},user),body=await r.json();
 assert.equal(r.status,201);assert.equal(body.taskCount,5);
 const batch=DB.calls.find(x=>x.method==="batch");
 assert.equal(batch.count,6);
 const writes=DB.calls.filter(x=>x.sql?.startsWith("INSERT INTO"));
 assert.equal(writes.length,6);assert.ok(writes.every(x=>x.params.includes(user.uid)));
});
test("sandbox is a dry-run only and rejects arbitrary executable steps",async()=>{
 const DB=dbProbe(),user={uid:"github:owner-2"};
 const req=new Request("https://zmili.irahal.online/mission/api/sandbox",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({steps:[{type:"deploy",label:"production deployment"}]})});
 const r=await missionControlApi(req,{DB},user),body=await r.json();
 assert.equal(r.status,201);assert.equal(body.result.executed,false);assert.equal(body.result.externalCalls,0);assert.equal(body.result.sideEffects,0);
 const bad=new Request("https://zmili.irahal.online/mission/api/sandbox",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({steps:[{type:"shell",label:"run arbitrary code"}]})});
 const rejected=await missionControlApi(bad,{DB},user);assert.equal(rejected.status,400);
});
test("usage ledger records token counts and leaves cost unknown without configured rates",async()=>{
 const DB=dbProbe();
 await recordAgentUsage({DB},"github:owner-3","run-123","workers-ai",{prompt_tokens:12,completion_tokens:8,total_tokens:20});
 const write=DB.calls.find(x=>x.sql.includes("INSERT INTO usage_ledger"));
 assert.ok(write);assert.equal(write.params[0],"github:owner-3");assert.equal(write.params[4],12);assert.equal(write.params[5],8);assert.equal(write.params[6],20);assert.equal(write.params[7],null);
});

test("self-healing creates only one proposal per failed run even when it has multiple steps", async () => {
 const DB=dbProbe({failedRuns:[
  {run_id:"run-duplicate",goal:"Fix app",status:"failed",updated_at:10,details_json:"{}"},
  {run_id:"run-duplicate",goal:"Fix app",status:"failed",updated_at:10,details_json:"{\"step\":2}"}
 ]});
 const req=new Request("https://zmili.irahal.online/mission/api/self-heal/review",{method:"POST",headers:{"content-type":"application/json"},body:"{}"});
 const response=await missionControlApi(req,{DB},{uid:"github:owner-duplicate"});
 const body=await response.json();
 assert.equal(response.status,200);
 assert.equal(body.scanned,2);
 assert.equal(body.created,1);
 assert.equal(DB.calls.filter(x=>x.sql.startsWith("INSERT INTO repair_proposals")).length,1);
});

test("Mission Control read APIs bind every query to the authenticated owner", async () => {
 const DB=dbProbe(),user={uid:"github:owner-read"};
 const req=new Request("https://zmili.irahal.online/mission/api");
 const response=await missionControlApi(req,{DB},user);
 assert.equal(response.status,200);
 const selects=DB.calls.filter(x=>x.sql.startsWith("SELECT"));
 assert.equal(selects.length,5);
 assert.ok(selects.every(x=>x.sql.includes("WHERE user_id=?")&&x.params[0]===user.uid));
});

test("task updates include the authenticated owner in the UPDATE predicate", async () => {
 const DB=dbProbe(),user={uid:"github:owner-task"};
 const req=new Request("https://zmili.irahal.online/mission/api/tasks/a1b2c3d4-e5f6-4789-a012-123456789abc",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({status:"done"})});
 const response=await missionControlApi(req,{DB},user);
 assert.equal(response.status,200);
 const write=DB.calls.find(x=>x.sql.startsWith("UPDATE mission_tasks"));
 assert.match(write.sql,/WHERE task_id=\? AND user_id=\?/);
 assert.equal(write.params.at(-1),user.uid);
});

test("self-healing does not recreate a proposal after a previous decision", async () => {
 const DB=dbProbe({
  failedRuns:[{run_id:"run-already-reviewed",goal:"Fix app",status:"failed",updated_at:10,details_json:"{}"}],
  existingProposals:[{run_id:"run-already-reviewed"}]
 });
 const req=new Request("https://zmili.irahal.online/mission/api/self-heal/review",{method:"POST",headers:{"content-type":"application/json"},body:"{}"});
 const response=await missionControlApi(req,{DB},{uid:"github:owner-reviewed"});
 const body=await response.json();
 assert.equal(body.created,0);
 assert.equal(DB.calls.filter(x=>x.sql.startsWith("INSERT INTO repair_proposals")).length,0);
});

test("task updates return not-found for records outside the owner scope", async () => {
 const DB=dbProbe({changes:0}),user={uid:"github:owner-task-missing"};
 const req=new Request("https://zmili.irahal.online/mission/api/tasks/a1b2c3d4-e5f6-4789-a012-123456789abc",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({status:"done"})});
 const response=await missionControlApi(req,{DB},user);
 assert.equal(response.status,404);
});

test("repair decisions return not-found for missing or already-decided proposals", async () => {
 const DB=dbProbe({changes:0}),user={uid:"github:owner-proposal"};
 const req=new Request("https://zmili.irahal.online/mission/api/self-heal/a1b2c3d4-e5f6-4789-a012-123456789abc/approve",{method:"POST",headers:{"content-type":"application/json"},body:"{}"});
 const response=await missionControlApi(req,{DB},user);
 assert.equal(response.status,404);
});

test("self-healing redacts historical answer payloads and secrets before storing evidence", async () => {
 const secret="ghp_ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
 const DB=dbProbe({failedRuns:[{run_id:"run-secret",goal:"Fix api_key=do-not-store",status:"failed",updated_at:20,details_json:JSON.stringify({answer:"private raw answer",reason:"Bearer "+secret,tool:"memory.search"})}]});
 const req=new Request("https://zmili.irahal.online/mission/api/self-heal/review",{method:"POST",headers:{"content-type":"application/json"},body:"{}"});
 const response=await missionControlApi(req,{DB},{uid:"github:owner-secret"});
 assert.equal(response.status,200);
 const write=DB.calls.find(x=>x.sql?.startsWith("INSERT INTO repair_proposals"));
 assert.ok(write);
 const evidence=JSON.parse(write.params[4]);
 assert.equal(evidence.details.answer,undefined);
 assert.equal(JSON.stringify(evidence).includes(secret),false);
 assert.equal(write.params[3].includes("do-not-store"),false);
 const scan=DB.calls.find(x=>x.sql?.includes("FROM agent_runs"));
 assert.ok(scan);
 assert.doesNotMatch(scan.sql,/LEFT JOIN agent_steps/);
});
