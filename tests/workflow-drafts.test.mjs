import assert from "node:assert/strict";
import test from "node:test";
import { workflowDraftsApi } from "../workflow-drafts.js";

function makeDb({rows=[],changes=1}={}) {
  const calls=[];
  return {
    calls,
    prepare(sql) {
      let params=[];
      return {
        sql,
        get params(){return params},
        bind(...values){params=values;return this},
        async run(){calls.push({method:"run",sql,params});return {meta:{changes:sql.startsWith("CREATE")?0:changes}}},
        async all(){calls.push({method:"all",sql,params});return {results:rows.filter(row=>row.user_id===params[0])}}
      };
    }
  };
}
const request=(method,path,body)=>new Request("https://zmili.test"+path,{
  method,
  headers:{"content-type":"application/json"},
  ...(body===undefined?{}:{body:JSON.stringify(body)})
});

test("workflow drafts list only the authenticated user's records",async()=>{
  const DB=makeDb({rows:[
    {draft_id:"11111111-1111-4111-8111-111111111111",user_id:"alice",name:"Alice",definition_json:'{"steps":["research"]}',created_at:1,updated_at:2},
    {draft_id:"22222222-2222-4222-8222-222222222222",user_id:"bob",name:"Bob",definition_json:'{"steps":["test"]}',created_at:1,updated_at:2}
  ]});
  const response=await workflowDraftsApi(request("GET","/workflow-drafts"),{DB},{uid:"bob"});
  assert.equal(response.status,200);
  const data=await response.json();
  assert.deepEqual(data.items.map(item=>item.name),["Bob"]);
  const query=DB.calls.find(call=>call.method==="all");
  assert.match(query.sql,/WHERE user_id=\?/);
  assert.equal(query.params[0],"bob");
});

test("workflow draft creation validates steps and stores the authenticated owner",async()=>{
  const DB=makeDb();
  const response=await workflowDraftsApi(request("POST","/workflow-drafts",{name:"Research plan",steps:["research","analysis"]}),{DB},{uid:"alice"});
  assert.equal(response.status,201);
  const data=await response.json();
  assert.equal(data.item.name,"Research plan");
  assert.deepEqual(data.item.steps,["research","analysis"]);
  const insert=DB.calls.find(call=>call.sql.startsWith("INSERT INTO workflow_drafts"));
  assert.equal(insert.params[1],"alice");
  assert.deepEqual(JSON.parse(insert.params[3]),{version:1,steps:["research","analysis"]});
  const retention=DB.calls.find(call=>call.sql.startsWith("DELETE FROM workflow_drafts WHERE user_id=? AND draft_id NOT IN"));
  assert.deepEqual(retention.params,["alice","alice"]);
});

test("workflow draft creation rejects malformed identifiers",async()=>{
  const DB=makeDb();
  const response=await workflowDraftsApi(request("POST","/workflow-drafts",{id:"not-a-uuid",name:"Bad id",steps:["test"]}),{DB},{uid:"alice"});
  assert.equal(response.status,400);
  assert.equal(DB.calls.some(call=>call.sql.startsWith("INSERT INTO workflow_drafts")),false);
});

test("workflow draft creation rejects unknown steps and oversized plans",async()=>{
  const DB=makeDb();
  const invalid=await workflowDraftsApi(request("POST","/workflow-drafts",{name:"Bad",steps:["run-shell"]}),{DB},{uid:"alice"});
  assert.equal(invalid.status,400);
  const tooMany=await workflowDraftsApi(request("POST","/workflow-drafts",{name:"Too many",steps:Array(21).fill("test")}),{DB},{uid:"alice"});
  assert.equal(tooMany.status,400);
  assert.equal(DB.calls.some(call=>call.sql.startsWith("INSERT INTO workflow_drafts")),false);
});

test("workflow draft updates are owner-scoped and reject another user's draft",async()=>{
  const DB=makeDb({changes:0});
  const id="11111111-1111-4111-8111-111111111111";
  const response=await workflowDraftsApi(request("POST","/workflow-drafts",{id,name:"Changed",steps:["analysis"]}),{DB},{uid:"bob"});
  assert.equal(response.status,404);
  const update=DB.calls.find(call=>call.sql.startsWith("UPDATE workflow_drafts"));
  assert.match(update.sql,/WHERE draft_id=\? AND user_id=\?/);
  assert.deepEqual(update.params.slice(3),[id,"bob"]);
});

test("workflow draft delete is owner-scoped and returns 404 for another user's draft",async()=>{
  const DB=makeDb({changes:0});
  const id="11111111-1111-4111-8111-111111111111";
  const response=await workflowDraftsApi(request("DELETE","/workflow-drafts/"+id),{DB},{uid:"bob"});
  assert.equal(response.status,404);
  const deletion=DB.calls.find(call=>call.sql.startsWith("DELETE FROM workflow_drafts"));
  assert.match(deletion.sql,/draft_id=\? AND user_id=\?/);
  assert.deepEqual(deletion.params,[id,"bob"]);
});
