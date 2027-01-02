import test from "node:test";
import assert from "node:assert/strict";
import { requestOpsPlanApproval, executeApprovedOpsPlan } from "../ops-plan-execution.js";

function makeDb() {
  const tasks = new Map([["task-1", { task_id:"task-1", user_id:"owner-1", title:"Improve note search", priority:"P1" }]]);
  const approvals = new Map();
  const events = [];
  return {
    tasks, approvals, events,
    prepare(sql) {
      let args = [];
      return {
        bind(...values) { args = values; return this; },
        async first() {
          if (sql.includes("FROM ops_tasks")) {
            const row = tasks.get(args[0]);
            return row?.user_id === args[1] ? row : null;
          }
          if (sql.includes("FROM ops_plan_executions")) {
            const row = approvals.get(args[0]);
            return row?.user_id === args[1] ? row : null;
          }
          return null;
        },
        async run() {
          if (sql.includes("INSERT INTO ops_plan_executions")) {
            const [approval_id,task_id,user_id,payload_json,payload_hash,created_at,expires_at] = args;
            const status = "pending";
            approvals.set(approval_id,{approval_id,task_id,user_id,payload_json,payload_hash,status,created_at,expires_at});
            return {meta:{changes:1}};
          }
          if (sql.includes("INSERT INTO ops_task_events")) { events.push({sql,args}); return {meta:{changes:1}}; }
          if (sql.includes("UPDATE ops_plan_executions SET status='expired'")) {
            for (const row of approvals.values()) if(row.user_id===args[0]&&row.status==="pending"&&row.expires_at<=args[1]) row.status="expired";
            return {meta:{changes:1}};
          }
          if (sql.includes("UPDATE ops_plan_executions SET status='executing'")) {
            const row=approvals.get(args[1]);
            if(row&&row.user_id===args[2]&&row.status==="pending"&&row.payload_hash===args[3]&&row.expires_at>args[4]){row.status="executing";row.decided_at=args[0];return{meta:{changes:1}}}
            return {meta:{changes:0}};
          }
          if (sql.includes("UPDATE ops_plan_executions SET status='executed'")) {
            const row=approvals.get(args[4]);
            if(row){row.status="executed";row.branch_name=args[0];row.commit_sha=args[1];row.pr_number=args[2];row.pr_url=args[3]}
            return {meta:{changes:1}};
          }
          if (sql.includes("UPDATE ops_plan_executions SET status=?")) {
            const row=approvals.get(args[4]);
            if(row){row.status=args[0];row.branch_name=args[1];row.commit_sha=args[2];row.error=args[3]}
            return {meta:{changes:1}};
          }
          return {meta:{changes:1}};
        }
      };
    }
  };
}
const plan = {title:"Add note search",summary:"Implement indexed search for saved notes.",files:[{path:"notes-search.js",content:"export function searchNotes(items,q){return items.filter(x=>x.text.includes(q))}\n"}],tests:["node --test tests/notes-search.test.mjs"],risk:"Touches one new module only.",cost:"No paid external service.",rollback:"Close PR; no merge.",commitMessage:"Add note search module",prTitle:"Add saved note search",prBody:"Implements note search."};
const response = value => new Response(JSON.stringify(value),{status:200,headers:{"content-type":"application/json"}});
function githubMock(calls=[]) {
  return async (url,options={}) => {
    const path = new URL(String(url)).pathname;
    calls.push({path,method:options.method||"GET",body:options.body?JSON.parse(options.body):null});
    if(path.endsWith("/git/ref/heads/main"))return response({object:{sha:"a".repeat(40)}});
    if(path.endsWith("/git/commits/"+"a".repeat(40)))return response({tree:{sha:"b".repeat(40)}});
    if(path.endsWith("/git/trees"))return response({sha:"c".repeat(40)});
    if(path.endsWith("/git/commits"))return response({sha:"d".repeat(40)});
    if(path.endsWith("/git/refs"))return response({ref:"refs/heads/test"});
    if(path.endsWith("/pulls"))return response({number:166,html_url:"https://github.com/ira7al/Zmili/pull/166"});
    throw new Error("unexpected " + path);
  };
}

test("plan approval binds exact file content, tests, risk and rollback to owner and hash", async () => {
  const db=makeDb();
  const requested=await requestOpsPlanApproval(db,"owner-1","task-1",plan,1000);
  assert.equal(requested.executionScope,"create_branch_and_pull_request_only");
  assert.equal(requested.payload.files[0].content,plan.files[0].content);
  assert.equal(db.approvals.get(requested.approvalId).payload_hash,requested.payloadHash);
  assert.equal(db.events[0].args[4],"task.execution_plan_requested");
  const other=await requestOpsPlanApproval(db,"owner-2","task-1",plan,1000);
  assert.match(other.error,/غير موجودة/);
});

test("plan approval rejects protected paths and path traversal", async () => {
  const db=makeDb();
  await assert.rejects(()=>requestOpsPlanApproval(db,"owner-1","task-1",{...plan,files:[{path:"wrangler.jsonc",content:"{}"}]},1000),/محمي/);
  await assert.rejects(()=>requestOpsPlanApproval(db,"owner-1","task-1",{...plan,files:[{path:"docs/../secrets.js",content:"x"}]},1000),/مسار/);
  await assert.rejects(()=>requestOpsPlanApproval(db,"owner-1","task-1",{...plan,files:[{path:"docs/config.js",content:"const api_key = \"ghp_abcdefghijklmnopqrstuvwxyz123456\";"}]},1000),/سر أو مفتاح/);
  for (const path of ["src/auth.js","src/security.mjs","nested/permissions.js","lib/repo-access.cjs","src/mobile-auth.js","src/github-app-key.js",".github/workflows/deploy.yml","config/wrangler.json","nested/.env.production","docs/private-key.md"]) {
    await assert.rejects(() => requestOpsPlanApproval(db,"owner-1","task-1",{...plan,files:[{path,content:"safe text"}]},1000), /محمي/);
  }
  const allowed = await requestOpsPlanApproval(db,"owner-1","task-1",{...plan,files:[{path:"src/features/notes-search.js",content:"export const ok = true;"}]},1000);
  assert.equal(allowed.payload.files[0].path,"src/features/notes-search.js");
});

test("approved immutable plan creates a GitHub branch and PR, never merges or deploys", async () => {
  const db=makeDb(),calls=[];
  const requested=await requestOpsPlanApproval(db,"owner-1","task-1",plan,1000);
  const result=await executeApprovedOpsPlan(db,"owner-1",{approvalId:requested.approvalId,payloadHash:requested.payloadHash},{now:2000,tokenProvider:async()=> "short-lived-token",fetchImpl:githubMock(calls)});
  assert.equal(result.ok,true);
  assert.equal(result.status,"executed");
  assert.equal(result.prNumber,166);
  assert.equal(result.merged,false);
  assert.equal(result.deployed,false);
  assert.ok(calls.some(x=>x.path.endsWith("/git/refs")&&x.method==="POST"));
  assert.ok(calls.some(x=>x.path.endsWith("/pulls")&&x.method==="POST"));
  assert.equal(calls.some(x=>/\/merges$|\/deployments$/.test(x.path)),false);
  assert.equal(db.approvals.get(requested.approvalId).status,"executed");
  assert.ok(db.events.some(x=>x.args[4]==="task.execution_plan_pr_created"));
  const replay=await executeApprovedOpsPlan(db,"owner-1",{approvalId:requested.approvalId,payloadHash:requested.payloadHash},{now:3000,tokenProvider:async()=> "token",fetchImpl:githubMock([])});
  assert.match(replay.error,/استهلاك/);
});

test("plan execution rejects tampering, expiry and unavailable write permission before GitHub writes", async () => {
  const db=makeDb(),calls=[];
  const requested=await requestOpsPlanApproval(db,"owner-1","task-1",plan,1000);
  const tampered=await executeApprovedOpsPlan(db,"owner-1",{approvalId:requested.approvalId,payloadHash:"0".repeat(64)},{now:2000,tokenProvider:async()=> "token",fetchImpl:githubMock(calls)});
  assert.match(tampered.error,/بصمة/);
  const expired=await executeApprovedOpsPlan(db,"owner-1",{approvalId:requested.approvalId,payloadHash:requested.payloadHash},{now:requested.expiresAt+1,tokenProvider:async()=> "token",fetchImpl:githubMock(calls)});
  assert.match(expired.error,/انتهت/);
  const requested2=await requestOpsPlanApproval(db,"owner-1","task-1",plan,5000);
  const noPermission=await executeApprovedOpsPlan(db,"owner-1",{approvalId:requested2.approvalId,payloadHash:requested2.payloadHash},{now:6000,tokenProvider:async()=>{throw new Error("github_http_403")},fetchImpl:githubMock(calls)});
  assert.match(noPermission.error,/github_http_403/);
  assert.equal(calls.length,0);
});
