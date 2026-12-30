import test from "node:test";
import assert from "node:assert/strict";
import { listAgentTools, revokeAgentToolGrant } from "../agent-runtime.js";

function makeDb({ tools = [], grants = [], revokeChanges = 1 } = {}) {
 const calls=[];
 return {
  calls,
  async batch(statements) {
   const out=[];
   for(const statement of statements){
    calls.push({method:"batch",sql:statement.sql,params:statement.params});
    out.push({meta:{changes:statement.sql.includes("UPDATE tool_grants")?revokeChanges:statement.sql.includes("INSERT INTO audit_events")&&revokeChanges?1:0}});
   }
   return out;
  },
  prepare(sql) {
   let params=[];
   return {
    get sql(){return sql;},
    get params(){return params;},
    bind(...values){params=values;return this;},
    async run(){calls.push({method:"run",sql,params});return{meta:{changes:sql.includes("UPDATE tool_grants")?revokeChanges:0}};},
    async first(){
     calls.push({method:"first",sql,params});
     if(sql.includes("FROM tool_registry"))return tools.find(x=>x.name===params[0])||null;
     return null;
    },
    async all(){
     calls.push({method:"all",sql,params});
     if(sql.includes("FROM tool_registry"))return{results:tools};
     if(sql.includes("FROM tool_grants"))return{results:grants.filter(x=>x.user_id===params[0])};
     return{results:[]};
    }
   };
  }
 };
}

const tools=[{name:"memory.search",risk:"read",description:"Search own notes",enabled:1}];
const grants=[
 {user_id:"alice",tool_name:"memory.search",scope:"read:own_memory",revoked_at:null},
 {user_id:"bob",tool_name:"memory.search",scope:"read:own_memory",revoked_at:123}
];

test("tool permissions list only the authenticated user's grants",async()=>{
 const DB=makeDb({tools,grants});
 const rows=await listAgentTools({DB},"alice");
 assert.equal(rows.length,1);
 assert.deepEqual(rows[0].grants,[{scope:"read:own_memory",active:true,revokedAt:null}]);
 const q=DB.calls.find(x=>x.method==="all"&&x.sql.includes("FROM tool_grants"));
 assert.match(q.sql,/WHERE user_id=\?/);
 assert.equal(q.params[0],"alice");
});

test("revocation is scoped to the authenticated user and exact grant",async()=>{
 const DB=makeDb({tools,grants});
 const result=await revokeAgentToolGrant({DB},"alice","memory.search","read:own_memory");
 assert.deepEqual(result,{ok:true,status:"revoked"});
 const q=DB.calls.find(x=>x.method==="batch"&&x.sql.includes("UPDATE tool_grants"));
 assert.match(q.sql,/user_id=\?/);
 assert.deepEqual(q.params.slice(1),["alice","memory.search","read:own_memory"]);
 assert.ok(DB.calls.some(x=>x.method==="batch"&&x.params.includes("tool.grant_revoked")));
});

test("revoking a grant owned by another user changes nothing",async()=>{
 const DB=makeDb({tools,grants,revokeChanges:0});
 const result=await revokeAgentToolGrant({DB},"bob","memory.search","read:own_memory");
 assert.equal(result.ok,false);
 assert.match(result.error,/غير موجودة/);
});

test("invalid scopes are rejected",async()=>{
 const DB=makeDb({tools,grants});
 const result=await revokeAgentToolGrant({DB},"alice","memory.search","*");
 assert.equal(result.ok,false);
 assert.match(result.error,/غير صالحة/);
 assert.equal(DB.calls.some(x=>x.sql.includes("UPDATE tool_grants")),false);
});
