import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";
const request=(method,path,origin="https://zmili.irahal.online")=>new Request("https://zmili.irahal.online"+path,{method,headers:{"cookie":"zs=synthetic-session",...(origin?{origin}:{})}});
function makeDb(){const calls=[];return{calls,prepare(sql){let params=[];return{bind(...v){params=v;return this},async first(){calls.push({sql,params,method:"first"});if(sql.includes("FROM sessions"))return{uid:"github:owner",name:"owner"};if(sql.includes("COUNT(*) AS n"))return{n:0};return null},async all(){calls.push({sql,params,method:"all"});return{results:[]}},async run(){calls.push({sql,params,method:"run"});return{meta:{changes:1}}}}}}}
test("team API rejects unauthenticated access",async()=>{const r=await worker.fetch(new Request("https://zmili.irahal.online/team/runs"),{DB:makeDb()},{});assert.equal(r.status,401)});
test("team API rejects cross-origin writes before accessing session or D1",async()=>{const DB=makeDb();const r=await worker.fetch(request("POST","/team/run","https://attacker.example"),{DB},{});assert.equal(r.status,403);assert.equal(DB.calls.length,0)});
test("team API requires the authenticated owner for history",async()=>{const DB=makeDb();const r=await worker.fetch(request("GET","/team/runs"),{DB},{});assert.equal(r.status,200);const q=DB.calls.find(x=>x.method==="all"&&x.sql.includes("FROM team_runs"));assert.match(q.sql,/WHERE user_id=\\?/);assert.deepEqual(q.params,["github:owner"])});
