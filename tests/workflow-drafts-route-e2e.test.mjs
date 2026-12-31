import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";

const uid="github:360656783";
function makeDb({rows=[]}={}) {
  const calls=[];
  return {
    calls,
    prepare(sql) {
      let params=[];
      return {
        sql,
        bind(...values){params=values;return this;},
        async first(){
          calls.push({method:"first",sql,params});
          if(sql.includes("FROM sessions"))return {uid,name:"owner"};
          return null;
        },
        async all(){
          calls.push({method:"all",sql,params});
          if(sql.includes("FROM workflow_drafts"))return {results:rows.filter(row=>row.user_id===params[0])};
          return {results:[]};
        },
        async run(){
          calls.push({method:"run",sql,params});
          return {meta:{changes:sql.startsWith("UPDATE")?1:0}};
        }
      };
    }
  };
}
const auth=(method,path,body,origin="https://zmili.irahal.online")=>new Request("https://zmili.irahal.online"+path,{
  method,
  headers:{"cookie":"zs=synthetic-session",...(origin?{origin}:{}),...(body?{"content-type":"application/json"}:{})},
  ...(body?{body:JSON.stringify(body)}:{})
});

test("workflow draft route rejects unauthenticated access",async()=>{
  const response=await worker.fetch(new Request("https://zmili.irahal.online/workflow-drafts"),{DB:makeDb()}, {});
  assert.equal(response.status,401);
});

test("workflow draft route enforces same-origin mutation before database access",async()=>{
  const DB=makeDb();
  const response=await worker.fetch(auth("POST","/workflow-drafts",{name:"Plan",steps:["research"]},"https://attacker.example"),{DB},{});
  assert.equal(response.status,403);
  assert.equal(DB.calls.length,0);
});

test("authenticated workflow draft listing is scoped to the session owner",async()=>{
  const DB=makeDb({rows:[
    {draft_id:"11111111-1111-4111-8111-111111111111",user_id:uid,name:"Owner plan",definition_json:'{"steps":["research"]}',created_at:1,updated_at:2},
    {draft_id:"22222222-2222-4222-8222-222222222222",user_id:"github:other",name:"Other plan",definition_json:'{"steps":["test"]}',created_at:1,updated_at:2}
  ]});
  const response=await worker.fetch(auth("GET","/workflow-drafts"),{DB},{});
  assert.equal(response.status,200);
  const data=await response.json();
  assert.deepEqual(data.items.map(item=>item.name),["Owner plan"]);
  const query=DB.calls.find(call=>call.method==="all"&&call.sql.includes("FROM workflow_drafts"));
  assert.match(query.sql,/WHERE user_id=\?/);
  assert.deepEqual(query.params,[uid]);
});

test("authenticated same-origin creation stores owner id and applies retention",async()=>{
  const DB=makeDb();
  const response=await worker.fetch(auth("POST","/workflow-drafts",{name:"Plan",steps:["research","analysis"]}),{DB},{});
  assert.equal(response.status,201);
  const data=await response.json();
  assert.equal(data.item.name,"Plan");
  const insert=DB.calls.find(call=>call.sql.startsWith("INSERT INTO workflow_drafts"));
  assert.equal(insert.params[1],uid);
  const retention=DB.calls.find(call=>call.sql.startsWith("DELETE FROM workflow_drafts WHERE user_id=? AND draft_id NOT IN"));
  assert.deepEqual(retention.params,[uid,uid]);
});
