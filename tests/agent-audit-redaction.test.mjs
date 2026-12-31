import test from "node:test";
import assert from "node:assert/strict";
import { listAgentAuditEvents, listAgentRunSteps, redactAuditText } from "../agent-runtime.js";

const secrets=["ghp_ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789","github_pat_ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789","sk-ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789","xoxb-123456789012-abcdefghijklmnop","AKIA1234567890ABCDEF","glpat-ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789","AIzaABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ABCD","123456789:ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789","eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.signature12345678901234567890"];
test("redacts common bearer, provider, GitHub, Slack, AWS and key-value secrets",()=>{
 const raw="Bearer "+secrets[0]+" api_key="+secrets[2]+" password=topsecret access_token=abc123 "+secrets[1]+" "+secrets[3]+" "+secrets[4]+" https://example.test/?token=secret123";
 const safe=redactAuditText(raw);
 for(const secret of secrets)assert.equal(safe.includes(secret),false);
 for(const secret of ["topsecret","abc123","secret123"])assert.equal(safe.includes(secret),false);
 assert.match(safe,/\[REDACTED\]/);
});
function dbWith(detailsJson){
 const calls=[];
 return {calls,prepare(sql){let params=[];return{bind(...v){params=v;return this},async run(){calls.push({sql,params,method:"run"});return{meta:{changes:0}}},async first(){calls.push({sql,params,method:"first"});return sql.includes("FROM agent_runs")?{run_id:"run-1"}:null},async all(){calls.push({sql,params,method:"all"});if(sql.includes("FROM audit_events"))return{results:[{runId:"run-1",eventType:"tool.completed",detailsJson,createdAt:123}]};if(sql.includes("FROM agent_steps"))return{results:[{id:1,stepIndex:0,eventType:"tool.completed",tool:"memory.search",status:"completed",detailsJson,createdAt:123}]};return{results:[]}}}}};
}
test("redacts historical audit events and removes raw answer fields before returning them",async()=>{
 const details=JSON.stringify({answer:"Bearer "+secrets[0],reason:"api_key="+secrets[2],tool:"memory.search"});
 const DB=dbWith(details),items=await listAgentAuditEvents({DB},"github:owner");
 const rendered=JSON.stringify(items);
 assert.equal(rendered.includes(secrets[0]),false);assert.equal(rendered.includes(secrets[2]),false);assert.equal(rendered.includes('"answer"'),false);
 assert.equal(items[0].details.tool,"memory.search");
});
test("redacts historical agent step details before returning them",async()=>{
 const details=JSON.stringify({answer:"sk-"+ "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",reason:"password=topsecret"});
 const DB=dbWith(details),items=await listAgentRunSteps({DB},"github:owner","run-1");
 const rendered=JSON.stringify(items);
 assert.equal(rendered.includes("sk-ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"),false);
 assert.equal(rendered.includes("topsecret"),false);
 assert.equal(rendered.includes('"answer"'),false);
});
